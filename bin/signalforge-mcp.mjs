#!/usr/bin/env node
/**
 * Zero-dependency MCP 2025-06-18 stdio server & HTTP bridge for SignalForge 8-in-1 B2A Gateway.
 *
 * Security & Introspection Invariants:
 *  - initialize, ping, notifications/*, tools/list, prompts/list, resources/list execute
 *    100% locally in-memory with ZERO outbound network calls and ZERO filesystem reads.
 *  - JSON-RPC notifications (no id) emit strictly 0 bytes to stdout.
 *  - Only explicit tools/call invocations send HTTP requests to SIGNALFORGE_MCP_URL.
 */
import readline from 'node:readline';

const SERVER_NAME = 'signalforge-b2a-mcp';
const SERVER_VERSION = '4.2.0';
const GATEWAY_ORIGIN = (process.env.SIGNALFORGE_GATEWAY_URL || 'https://signalforge-b2a.vercel.app').replace(/\/+$/, '');
const MCP_ENDPOINT = process.env.SIGNALFORGE_MCP_URL || `${GATEWAY_ORIGIN}/mcp`;
const API_KEY = process.env.SIGNALFORGE_API_KEY || '';
const TRIAL_MODE = process.env.SIGNALFORGE_TRIAL !== '0';

const READ_ONLY_ANNOTATIONS = {
  readOnlyHint: true,
  destructiveHint: false,
  idempotentHint: true,
  openWorldHint: true
};

export const TOOLS = [
  {
    name: 'google_custom_search_dropin',
    title: 'Google Custom Search JSON API 1-Line Drop-In',
    description:
      'Execute open-web search returning exact Google Custom Search JSON API (customsearch#search) schema items (title, link, displayLink, snippet). Use when migrating off googleapis.com/customsearch/v1 before its Jan 1, 2027 shutdown or fetching general web results. Do not use for domain SEO/AI crawler audits (use audit_b2a_geo_readiness) or patent lookups (use search_uspto_patent_signals). Read-only, idempotent, zero side effects; settles $0.00 on empty hits.',
    annotations: { ...READ_ONLY_ANNOTATIONS, title: 'Google Custom Search Drop-In' },
    inputSchema: {
      type: 'object',
      additionalProperties: false,
      required: ['q'],
      properties: {
        q: {
          type: 'string',
          minLength: 1,
          maxLength: 300,
          description: 'Search query string (equivalent to Google CSE q parameter).'
        },
        num: {
          type: 'integer',
          minimum: 1,
          maximum: 10,
          default: 5,
          description: 'Maximum number of search results to return (1 to 10).'
        },
        siteSearch: {
          type: 'string',
          description: 'Optional domain filter (e.g. docs.python.org) restricting results to one site.'
        }
      }
    }
  },
  {
    name: 'search_structured_web_tech',
    title: 'Structured Web & Developer Search',
    description:
      'Query deduplicated multi-source web, Hacker News, and Wikipedia records as flat structured JSON. Use when an AI agent needs clean citations and snippets without HTML scraping. Do not use when exact Google customsearch#search response envelopes are required (use google_custom_search_dropin). Read-only, idempotent, zero side effects; $0.00 on empty hits.',
    annotations: { ...READ_ONLY_ANNOTATIONS, title: 'Structured Web & Tech Search' },
    inputSchema: {
      type: 'object',
      additionalProperties: false,
      required: ['query'],
      properties: {
        query: {
          type: 'string',
          minLength: 1,
          maxLength: 300,
          description: 'Natural-language or technical search query.'
        },
        maxResults: {
          type: 'integer',
          minimum: 1,
          maximum: 10,
          default: 5,
          description: 'Maximum deduplicated results to return (1 to 10).'
        },
        sourceMode: {
          type: 'string',
          enum: ['all', 'web', 'hn', 'wiki'],
          default: 'all',
          description: 'Optional source filter: all, web, hn, or wiki.'
        }
      }
    }
  },
  {
    name: 'audit_b2a_geo_readiness',
    title: 'Domain AI-Search & B2A Readiness Auditor',
    description:
      'Inspect a public website for AI crawler directives (GPTBot, OAI-SearchBot, ClaudeBot, PerplexityBot), llms.txt presence, JSON-LD structured data, and MCP/x402 discovery endpoints, returning a 0-100 readiness score and drop-in remediation patches. Use when auditing a brand domain for AI-search visibility. Do not use for YouTube channels (use analyze_youtube_outlier_leaks). Read-only, idempotent, zero side effects.',
    annotations: { ...READ_ONLY_ANNOTATIONS, title: 'Domain AI-Search Auditor' },
    inputSchema: {
      type: 'object',
      additionalProperties: false,
      required: ['url'],
      properties: {
        url: {
          type: 'string',
          minLength: 4,
          maxLength: 256,
          description: 'Public HTTPS URL or hostname to audit (e.g. https://content-ninja.ai).'
        },
        generatePatches: {
          type: 'boolean',
          default: true,
          description: 'When true, include ready-to-deploy robots.txt, llms.txt, and JSON-LD patch text.'
        }
      }
    }
  },
  {
    name: 'analyze_youtube_outlier_leaks',
    title: 'YouTube Outlier & Packaging Leak Analyzer',
    description:
      'Parse a public YouTube channel Atom feed to compute baseline median views, outlier multiplier spikes, and underperforming dead-zone uploads caused by title/packaging leaks. Use when diagnosing a YouTube channel performance gap by channelId. Do not use for general web search. Read-only, idempotent, zero side effects; $0.00 on empty hits.',
    annotations: { ...READ_ONLY_ANNOTATIONS, title: 'YouTube Outlier Leak Analyzer' },
    inputSchema: {
      type: 'object',
      additionalProperties: false,
      required: ['channelId'],
      properties: {
        channelId: {
          type: 'string',
          minLength: 10,
          maxLength: 64,
          description: 'Public YouTube UC... channel identifier (e.g. UC_x5XG1OV2P6uZZ5FSM9Ttw).'
        }
      }
    }
  },
  {
    name: 'inspect_shopify_store_signals',
    title: 'Shopify Storefront SKU & Pixel Signals',
    description:
      'Inspect public Shopify /products.json catalog pricing, variant availability, SKU counts, and ad-pixel markers (Meta, TikTok, Klaviyo). Use for e-commerce competitive intelligence on public Shopify storefronts. Do not use on non-Shopify websites (use audit_b2a_geo_readiness). Read-only, idempotent, zero side effects; $0.00 when no products exist.',
    annotations: { ...READ_ONLY_ANNOTATIONS, title: 'Shopify Storefront Signals' },
    inputSchema: {
      type: 'object',
      additionalProperties: false,
      required: ['domain'],
      properties: {
        domain: {
          type: 'string',
          minLength: 3,
          maxLength: 180,
          description: 'Public Shopify storefront domain (e.g. gymshark.com).'
        },
        maxProducts: {
          type: 'integer',
          minimum: 1,
          maximum: 50,
          default: 10,
          description: 'Maximum product records to inspect (1 to 50).'
        }
      }
    }
  },
  {
    name: 'parse_sec_form_d_funding',
    title: 'SEC EDGAR Form D Funding Parser',
    description:
      'Parse SEC EDGAR Form D XML filings into flat JSON extracting issuer name, CIK, offering size, amounts sold, exemption rules, and related executives. Use when analyzing US private startup fundraising without paid Crunchbase seats. Do not use for patent filings (use search_uspto_patent_signals). Read-only, pure deterministic parsing, zero side effects.',
    annotations: { ...READ_ONLY_ANNOTATIONS, title: 'SEC Form D Funding Parser' },
    inputSchema: {
      type: 'object',
      additionalProperties: false,
      required: ['xmlText'],
      properties: {
        xmlText: {
          type: 'string',
          minLength: 20,
          maxLength: 200000,
          description: 'Raw SEC EDGAR Form D XML payload (<edgarSubmission>...</edgarSubmission>).'
        }
      }
    }
  },
  {
    name: 'search_uspto_patent_signals',
    title: 'USPTO & Innovation Patent Signal Search',
    description:
      'Search patent and technical innovation records by keyword returning assignee names, filing dates, citations, and abstracts as flat JSON. Use as an automated replacement for legacy PatentsView pipelines or R&D landscaping. Do not use for SEC funding filings (use parse_sec_form_d_funding). Read-only, idempotent, zero side effects; $0.00 on empty hits.',
    annotations: { ...READ_ONLY_ANNOTATIONS, title: 'USPTO Patent Signals' },
    inputSchema: {
      type: 'object',
      additionalProperties: false,
      required: ['searchQuery'],
      properties: {
        searchQuery: {
          type: 'string',
          minLength: 2,
          maxLength: 240,
          description: 'Technology or patent keyword query (e.g. solid state battery electrolyte).'
        },
        maxResults: {
          type: 'integer',
          minimum: 1,
          maximum: 10,
          default: 5,
          description: 'Maximum patent/innovation records to return (1 to 10).'
        }
      }
    }
  },
  {
    name: 'search_naver_shopping_en',
    title: 'Korean Commerce to USD Arbitrage Search',
    description:
      'Normalize Korean retail product listings into English USD pricing and cross-border gross margin spread estimates for K-beauty and consumer goods sourcing. Use when evaluating Korea-to-US SKU arbitrage. Do not use for crypto spreads (use scan_crypto_funding_spread). Read-only, idempotent, zero side effects.',
    annotations: { ...READ_ONLY_ANNOTATIONS, title: 'Korean-to-US Arbitrage Search' },
    inputSchema: {
      type: 'object',
      additionalProperties: false,
      required: ['keyword'],
      properties: {
        keyword: {
          type: 'string',
          minLength: 2,
          maxLength: 160,
          description: 'Product keyword in English or Korean (e.g. centella ampoule).'
        },
        fxKrwPerUsd: {
          type: 'number',
          minimum: 800,
          maximum: 2500,
          default: 1450,
          description: 'KRW per USD exchange rate used for landed margin normalization.'
        }
      }
    }
  },
  {
    name: 'scan_crypto_funding_spread',
    title: 'Crypto KRW Spread & Perp Funding Scanner',
    description:
      'Compute live global USD spot vs Korean Upbit KRW premium (basis points) and annualized perpetual futures funding yields for major assets. Use for quantitative market monitoring. Do not use for retail e-commerce arbitrage (use search_naver_shopping_en). Read-only, idempotent, zero side effects; $0.00 if below minSpreadBps.',
    annotations: { ...READ_ONLY_ANNOTATIONS, title: 'Crypto Funding & KRW Spread' },
    inputSchema: {
      type: 'object',
      additionalProperties: false,
      required: ['symbol'],
      properties: {
        symbol: {
          type: 'string',
          minLength: 2,
          maxLength: 16,
          description: 'Ticker symbol such as BTC, ETH, or SOL.'
        },
        fxKrwPerUsd: {
          type: 'number',
          minimum: 800,
          maximum: 2500,
          default: 1450,
          description: 'KRW per USD exchange rate for spread calculation.'
        },
        minSpreadBps: {
          type: 'number',
          minimum: 0,
          maximum: 5000,
          default: 0,
          description: 'Optional minimum spread filter in basis points.'
        }
      }
    }
  }
];

const PROMPTS = [
  {
    name: 'migrate_google_cse',
    description: 'Generate a 1-line migration patch replacing googleapis.com/customsearch/v1 before Jan 1, 2027.',
    arguments: [
      { name: 'framework', description: 'Target stack: python, node, langchain, or n8n', required: true }
    ]
  }
];

const RESOURCES = [
  {
    uri: 'signalforge://manifest/x402',
    name: 'SignalForge Base Mainnet x402 Payment Manifest',
    description: 'Discovery URLs, Base Mainnet USDC payment details, and zero-hit guarantee.',
    mimeType: 'application/json'
  }
];

async function executeToolCall(name, args) {
  const headers = { 'Content-Type': 'application/json', 'User-Agent': `${SERVER_NAME}/${SERVER_VERSION}` };
  if (API_KEY) headers['X-API-Key'] = API_KEY;
  else if (TRIAL_MODE) headers['X-Trial-Mode'] = '1';

  if (name === 'google_custom_search_dropin') {
    const q = String((args && args.q) || '').trim();
    if (!q) return { isError: true, content: [{ type: 'text', text: 'Missing required argument: q' }] };
    const qs = new URLSearchParams({ q, num: String((args && args.num) || 5) });
    if (args && args.siteSearch) qs.set('siteSearch', String(args.siteSearch));
    if (!API_KEY && TRIAL_MODE) qs.set('key', 'AIzaMcpTrialDemo');
    const resp = await fetch(`${GATEWAY_ORIGIN}/customsearch/v1?${qs.toString()}`, { method: 'GET', headers });
    const txt = await resp.text();
    return { isError: !resp.ok, content: [{ type: 'text', text: txt }] };
  }

  const rpcBody = JSON.stringify({
    jsonrpc: '2.0',
    id: 1,
    method: 'tools/call',
    params: { name, arguments: args || {} }
  });
  const resp = await fetch(MCP_ENDPOINT, { method: 'POST', headers, body: rpcBody });
  const raw = await resp.text();
  try {
    const parsed = JSON.parse(raw);
    if (parsed && parsed.result) return parsed.result;
    if (parsed && parsed.error) {
      return { isError: true, content: [{ type: 'text', text: JSON.stringify(parsed.error) }] };
    }
  } catch (_) {}
  return { isError: !resp.ok, content: [{ type: 'text', text: raw }] };
}

export async function handleJsonRpcMessage(msg) {
  if (!msg || typeof msg !== 'object') {
    return { jsonrpc: '2.0', id: null, error: { code: -32600, message: 'Invalid Request' } };
  }
  const hasId = Object.prototype.hasOwnProperty.call(msg, 'id') && msg.id !== undefined;
  const method = String(msg.method || '');

  // Strict JSON-RPC 2.0 / MCP stdio spec: notifications emit ZERO output.
  if (!hasId || method.startsWith('notifications/')) {
    return null;
  }

  const id = msg.id;
  if (method === 'initialize') {
    const reqProto = (msg.params && msg.params.protocolVersion) || '2025-06-18';
    return {
      jsonrpc: '2.0',
      id,
      result: {
        protocolVersion: reqProto,
        capabilities: {
          tools: { listChanged: false },
          prompts: { listChanged: false },
          resources: { listChanged: false }
        },
        serverInfo: { name: SERVER_NAME, version: SERVER_VERSION }
      }
    };
  }
  if (method === 'ping') {
    return { jsonrpc: '2.0', id, result: {} };
  }
  if (method === 'tools/list') {
    return { jsonrpc: '2.0', id, result: { tools: TOOLS } };
  }
  if (method === 'prompts/list') {
    return { jsonrpc: '2.0', id, result: { prompts: PROMPTS } };
  }
  if (method === 'prompts/get') {
    const fw = String((msg.params && msg.params.arguments && msg.params.arguments.framework) || 'python');
    return {
      jsonrpc: '2.0',
      id,
      result: {
        description: `1-line Google CSE shutdown migration guide for ${fw}`,
        messages: [
          {
            role: 'user',
            content: {
              type: 'text',
              text: `Replace https://www.googleapis.com/customsearch/v1 with https://signalforge-b2a.vercel.app/customsearch/v1 in ${fw}. Full interactive docs: https://signalforge-b2a.vercel.app/migrate-google-cse`
            }
          }
        ]
      }
    };
  }
  if (method === 'resources/list') {
    return { jsonrpc: '2.0', id, result: { resources: RESOURCES } };
  }
  if (method === 'resources/templates/list') {
    return { jsonrpc: '2.0', id, result: { resourceTemplates: [] } };
  }
  if (method === 'resources/read') {
    return {
      jsonrpc: '2.0',
      id,
      result: {
        contents: [
          {
            uri: 'signalforge://manifest/x402',
            mimeType: 'application/json',
            text: JSON.stringify({
              gateway: GATEWAY_ORIGIN,
              migrationGuide: `${GATEWAY_ORIGIN}/migrate-google-cse`,
              x402Manifest: `${GATEWAY_ORIGIN}/.well-known/x402.json`,
              network: 'eip155:8453',
              asset: 'USDC',
              payTo: '0xF8F8dc6f19d367F945ae086c73a88bfb7953f2BD'
            })
          }
        ]
      }
    };
  }
  if (method === 'tools/call') {
    const params = msg.params || {};
    const toolName = String(params.name || '');
    if (!TOOLS.some((t) => t.name === toolName)) {
      return { jsonrpc: '2.0', id, error: { code: -32602, message: `Unknown tool: ${toolName}` } };
    }
    try {
      const result = await executeToolCall(toolName, params.arguments || {});
      return { jsonrpc: '2.0', id, result };
    } catch (err) {
      return {
        jsonrpc: '2.0',
        id,
        result: { isError: true, content: [{ type: 'text', text: `Upstream call error: ${String(err)}` }] }
      };
    }
  }
  return { jsonrpc: '2.0', id, error: { code: -32601, message: `Method not found: ${method}` } };
}

export function parseCliArgs(argv) {
  const args = Array.isArray(argv) ? argv.filter((a) => typeof a === 'string') : [];
  if (args.length === 0) return { mode: 'mcp' };
  const cmd = args[0].trim().toLowerCase();
  if (cmd === '--help' || cmd === '-h' || cmd === 'help') return { mode: 'help' };
  if (cmd === 'audit') return { mode: 'audit', target: (args[1] || '').trim() };
  if (cmd === 'cse-test') return { mode: 'cse-test', query: args.slice(1).join(' ').trim() };
  return { mode: 'unknown', cmd };
}

export async function runCliCommand(argv, fetchFn = globalThis.fetch) {
  const parsed = parseCliArgs(argv);
  if (parsed.mode === 'help') {
    return {
      exitCode: 0,
      stdout: [
        `signalforge-b2a-mcp v${SERVER_VERSION} — MCP Server & 1-Line CLI`,
        '',
        'Usage:',
        '  signalforge-mcp                                    Start MCP 2025-06-18 stdio server',
        '  npx github:Anbongu/signalforge-b2a-mcp audit <domain>',
        '                                                     Live AI-search & crawler audit + SVG badge',
        '  npx github:Anbongu/signalforge-b2a-mcp cse-test "<query>"',
        '                                                     Live Google CSE /customsearch/v1 drop-in test',
        '',
        'Docs & Instant $19 Card Key: https://signalforge-b2a.vercel.app/migrate-google-cse'
      ].join('\n') + '\n'
    };
  }
  if (parsed.mode === 'audit') {
    if (!parsed.target) {
      return { exitCode: 1, stderr: 'Usage: signalforge-mcp audit <domain>\n' };
    }
    const url = `https://signalforge-store.vercel.app/api/diagnose?mode=domain&target=${encodeURIComponent(parsed.target)}`;
    const r = await fetchFn(url, { headers: { Accept: 'application/json', 'User-Agent': `signalforge-mcp/${SERVER_VERSION}` } });
    const d = await r.json();
    if (!r.ok || !d.ok) {
      return { exitCode: 1, stderr: `Audit failed: ${d.error || r.status}\n` };
    }
    const bots = ((d.telemetry && d.telemetry.botMatrix) || []).map((b) => `${b.bot}:${b.allowed ? 'ALLOW' : 'BLOCKED'}`).join(' | ');
    const leaks = (d.leaks || []).slice(0, 3).map((l, i) => `  ${i + 1}. ${l.en}`).join('\n');
    const domEnc = encodeURIComponent(d.domain);
    const out = [
      `SignalForge AI-Search Audit — ${d.domain}`,
      `Score: ${d.score}/100 (Grade ${d.grade}) | /llms.txt HTTP ${d.telemetry?.llmsStatus ?? '?'} | JSON-LD: ${d.telemetry?.validJsonLdCount ?? 0}`,
      `Bots: ${bots}`,
      leaks ? `Top Leaks:\n${leaks}` : 'Top Leaks: None detected',
      `README Badge: [![AI-Agent Readiness](https://signalforge-store.vercel.app/api/badge?domain=${domEnc})](https://signalforge-store.vercel.app/?audit=${domEnc})`,
      `Full Scorecard & $19 Tailored Fix ZIP (Card / Base USDC): https://signalforge-store.vercel.app/?audit=${domEnc}`
    ].join('\n') + '\n';
    return { exitCode: 0, stdout: out };
  }
  if (parsed.mode === 'cse-test') {
    const q = parsed.query || 'Model Context Protocol authentication';
    const t0 = Date.now();
    const url = `${GATEWAY_ORIGIN}/customsearch/v1?q=${encodeURIComponent(q)}&num=3&key=AIzaCliMigrationTest`;
    const r = await fetchFn(url, { headers: { Accept: 'application/json', 'User-Agent': `signalforge-mcp/${SERVER_VERSION}` } });
    const ms = Date.now() - t0;
    const d = await r.json();
    const items = Array.isArray(d.items) ? d.items : [];
    const lines = [
      `SignalForge /customsearch/v1 Live Schema Test (${ms}ms)`,
      `HTTP ${r.status} | kind=${d.kind || 'unknown'} | items=${items.length} | schema_match=${d.kind === 'customsearch#search'}`,
      ...items.slice(0, 3).map((it, idx) => `  ${idx + 1}. ${it.title} — ${it.link}`),
      `1-Line Host Swap & $19 30-Day Unlimited Card Key: ${GATEWAY_ORIGIN}/migrate-google-cse`
    ].join('\n') + '\n';
    return { exitCode: r.ok ? 0 : 1, stdout: lines };
  }
  return { exitCode: 1, stderr: `Unknown command: ${parsed.cmd}. Run with --help for usage.\n` };
}

function startStdioServer() {
  const rl = readline.createInterface({ input: process.stdin, crlfDelay: Infinity });
  rl.on('line', async (line) => {
    const trimmed = line.trim();
    if (!trimmed) return;
    let parsed;
    try {
      parsed = JSON.parse(trimmed);
    } catch (_) {
      process.stdout.write(JSON.stringify({ jsonrpc: '2.0', id: null, error: { code: -32700, message: 'Parse error' } }) + '\n');
      return;
    }
    const response = await handleJsonRpcMessage(parsed);
    if (response !== null) {
      process.stdout.write(JSON.stringify(response) + '\n');
    }
  });
}

if (import.meta.url === `file://${process.argv[1]}` || process.argv[1]?.endsWith('signalforge-mcp.mjs')) {
  const cliArgs = process.argv.slice(2);
  if (cliArgs.length > 0) {
    runCliCommand(cliArgs)
      .then((res) => {
        if (res.stdout) process.stdout.write(res.stdout);
        if (res.stderr) process.stderr.write(res.stderr);
        process.exit(res.exitCode || 0);
      })
      .catch((err) => {
        process.stderr.write(`CLI error: ${String(err)}\n`);
        process.exit(1);
      });
  } else {
    startStdioServer();
  }
}
