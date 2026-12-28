import test from 'node:test';
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import pathlib from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = pathlib.dirname(fileURLToPath(import.meta.url));
const BIN_PATH = pathlib.resolve(__dirname, '..', 'bin', 'signalforge-mcp.mjs');

function runStdioSession(messages) {
  return new Promise((resolve, reject) => {
    const child = spawn(process.execPath, [BIN_PATH], {
      env: { ...process.env, SIGNALFORGE_GATEWAY_URL: 'http://127.0.0.1:9' },
      stdio: ['pipe', 'pipe', 'pipe']
    });
    let out = '';
    let err = '';
    child.stdout.on('data', (d) => { out += d.toString('utf8'); });
    child.stderr.on('data', (d) => { err += d.toString('utf8'); });
    child.on('error', reject);
    child.on('close', (code) => resolve({ code, out, err }));
    for (const m of messages) {
      child.stdin.write(JSON.stringify(m) + '\n');
    }
    child.stdin.end();
  });
}

test('MCP stdio handshake, silent notifications, and offline 9-tool TDQS introspection pass with zero egress', async () => {
  const { code, out, err } = await runStdioSession([
    { jsonrpc: '2.0', id: 1, method: 'initialize', params: { protocolVersion: '2025-06-18', capabilities: {}, clientInfo: { name: 'smoke', version: '1.0' } } },
    { jsonrpc: '2.0', method: 'notifications/initialized' },
    { jsonrpc: '2.0', id: 2, method: 'ping' },
    { jsonrpc: '2.0', id: 3, method: 'tools/list', params: {} },
    { jsonrpc: '2.0', id: 4, method: 'prompts/list', params: {} },
    { jsonrpc: '2.0', id: 5, method: 'resources/list', params: {} }
  ]);
  assert.equal(code, 0, `stderr=${err}`);
  assert.equal(err, '');
  const lines = out.trim().split(/\r?\n/).map((l) => JSON.parse(l));
  // Exactly 5 responses for 5 requests (0 emitted for notifications/initialized)
  assert.equal(lines.length, 5);
  assert.equal(lines[0].id, 1);
  assert.equal(lines[0].result.serverInfo.version, '4.2.0');
  assert.equal(lines[1].id, 2);
  const tools = lines[2].result.tools;
  assert.equal(tools.length, 9);
  for (const t of tools) {
    assert.ok(t.description.length >= 120, `tool ${t.name} description too short`);
    assert.equal(t.annotations.readOnlyHint, true, `tool ${t.name} missing readOnlyHint`);
    assert.equal(t.annotations.destructiveHint, false);
    assert.equal(t.inputSchema.additionalProperties, false, `tool ${t.name} must forbid additionalProperties`);
  }
  assert.ok(lines[3].result.prompts.length >= 1);
  assert.ok(lines[4].result.resources.length >= 1);
});

test('CLI subcommands (--help, audit, cse-test) parse cleanly and format output without breaking MCP stdio', async () => {
  const mod = await import('../bin/signalforge-mcp.mjs');
  assert.deepEqual(mod.parseCliArgs([]), { mode: 'mcp' });
  assert.deepEqual(mod.parseCliArgs(['audit', 'anua.us']), { mode: 'audit', target: 'anua.us' });
  assert.deepEqual(mod.parseCliArgs(['cse-test', 'Model', 'Context']), { mode: 'cse-test', query: 'Model Context' });

  const helpRes = await mod.runCliCommand(['--help']);
  assert.equal(helpRes.exitCode, 0);
  assert.ok(helpRes.stdout.includes('signalforge-b2a-mcp v4.2.0'));

  const mockAuditFetch = async () => ({
    ok: true,
    status: 200,
    json: async () => ({
      ok: true,
      domain: 'anua.us',
      score: 58,
      grade: 'C',
      telemetry: { llmsStatus: 404, validJsonLdCount: 2, botMatrix: [{ bot: 'GPTBot', allowed: true }] },
      leaks: [{ en: 'Missing /llms.txt' }]
    })
  });
  const auditRes = await mod.runCliCommand(['audit', 'anua.us'], mockAuditFetch);
  assert.equal(auditRes.exitCode, 0);
  assert.ok(auditRes.stdout.includes('58/100'));
  assert.ok(auditRes.stdout.includes('https://signalforge-store.vercel.app/?audit=anua.us'));

  const mockCseFetch = async () => ({
    ok: true,
    status: 200,
    json: async () => ({
      kind: 'customsearch#search',
      items: [{ title: 'MCP Spec', link: 'https://modelcontextprotocol.io' }]
    })
  });
  const cseRes = await mod.runCliCommand(['cse-test', 'mcp'], mockCseFetch);
  assert.equal(cseRes.exitCode, 0);
  assert.ok(cseRes.stdout.includes('schema_match=true'));
});
