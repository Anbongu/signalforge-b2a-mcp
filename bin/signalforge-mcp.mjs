#!/usr/bin/env node
/**
 * Zero-dependency MCP stdio-to-HTTP bridge for SignalForge 8-in-1 B2A Gateway.
 * Connects Claude Desktop, Cursor, or any MCP host directly to https://signalforge-b2a.vercel.app/mcp.
 */
import readline from 'node:readline';

const ENDPOINT = process.env.SIGNALFORGE_MCP_URL || 'https://signalforge-b2a.vercel.app/mcp';
const API_KEY = process.env.SIGNALFORGE_API_KEY || '';
const TRIAL_MODE = process.env.SIGNALFORGE_TRIAL !== '0';

const rl = readline.createInterface({ input: process.stdin, crlfDelay: Infinity });
rl.on('line', async (line) => {
  const trimmed = line.trim();
  if (!trimmed) return;
  try {
    const headers = { 'Content-Type': 'application/json' };
    if (API_KEY) headers['X-API-Key'] = API_KEY;
    else if (TRIAL_MODE) headers['X-Trial-Mode'] = '1';
    const resp = await fetch(ENDPOINT, { method: 'POST', headers, body: trimmed });
    const text = await resp.text();
    process.stdout.write(text.replace(/\r?\n/g, ' ') + '\n');
  } catch (err) {
    let id = null;
    try { id = JSON.parse(trimmed).id ?? null; } catch (_) {}
    process.stdout.write(JSON.stringify({ jsonrpc: '2.0', id, error: { code: -32603, message: String(err) } }) + '\n');
  }
});
