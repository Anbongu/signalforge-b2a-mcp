# SignalForge 8-in-1 B2A Intelligence MCP, Google CSE Drop-In & x402 v2 Server

> **1-Line Drop-In Replacement for the Google Custom Search JSON API (`googleapis.com/customsearch/v1`, sunsetting Jan 1, 2027)** plus 8 pure-HTTP B2A intelligence engines over **MCP JSON-RPC 2.0**, **OpenAPI 3.1**, and **x402 v2 USDC** (Base & Solana, `$0.005–$0.015/call`, `$0.00` on empty/no-hit responses).

- **Live Gateway & Tester**: https://signalforge-b2a.vercel.app
- **Live Diagnostic Foundry & Badges**: https://signalforge-store.vercel.app
- **1-Line Google CSE Drop-In**: `GET https://signalforge-b2a.vercel.app/customsearch/v1`
- **MCP Endpoint**: `POST https://signalforge-b2a.vercel.app/mcp`
- **x402 Manifest**: https://signalforge-b2a.vercel.app/.well-known/x402.json
- **A2A Agent Card**: https://signalforge-b2a.vercel.app/.well-known/agent-card.json
- **OpenAPI 3.1**: https://signalforge-b2a.vercel.app/openapi.json

## 1-Line Google Custom Search JSON API Migration (Before Jan 1, 2027)

Swap ONLY the hostname — keep your existing `q`, `num`, `cx`, `siteSearch`, and `items[].{title, link, displayLink, snippet}` parser untouched:

```diff
- GET https://www.googleapis.com/customsearch/v1?key=AIza...&q=Model+Context+Protocol&num=5
+ GET https://signalforge-b2a.vercel.app/customsearch/v1?key=AIza...&q=Model+Context+Protocol&num=5
```

- **5 free daily migration checks** with any legacy `key=AIza...` or `?trial=1`.
- **Autonomous x402 agents**: call without `key` to receive a standard `HTTP 402` challenge (`$0.005 USDC` on Base `eip155:8453` or Solana Mainnet — 28% cheaper than Coinbase curated search).
- **Unlimited 30-day Pro Key (`$19 USDC`, zero KYC)**: unlock via `POST https://signalforge-b2a.vercel.app/x402/unlock-pro-key` or 1-click browser wallet at https://signalforge-store.vercel.app.

## 8 Mounted Intelligence Tools + 3 Whole-Job Agents

| Endpoint | MCP Tool | Price (x402 USDC) | Use Case |
| --- | --- | --- | --- |
| `GET /customsearch/v1` | `search_structured_web_tech` | `$0.005` | 1-line Google Custom Search JSON API (`customsearch#search`) drop-in |
| `POST /v1/web-search-refugee` | `search_structured_web_tech` | `$0.005` | Deduplicated multi-source web, HN & Wikipedia search JSON |
| `POST /v1/b2a-geo-audit` | `audit_b2a_geo_readiness` | `$0.015` | AI crawler (`GPTBot`/`ClaudeBot`), `llms.txt`, JSON-LD audit + patches |
| `POST /v1/yt-outlier-leak` | `analyze_youtube_outlier_leaks` | `$0.015` | YouTube Atom XML outlier multiplier & packaging leak analysis |
| `POST /v1/shopify-signals` | `inspect_shopify_store_signals` | `$0.015` | Shopify `/products.json` pricing, stock, Meta & TikTok pixel signals |
| `POST /v1/sec-form-d` | `parse_sec_form_d_funding` | `$0.005` | SEC EDGAR Form D XML funding round parser (Crunchbase alternative) |
| `POST /v1/uspto-patents` | `search_uspto_patent_signals` | `$0.005` | USPTO / OpenAlex innovation patent filing search (PatentsView replacement) |
| `POST /v1/naver-shopping-en` | `search_naver_shopping_en` | `$0.005` | Korean Naver Shopping normalized to English USD arbitrage spreads |
| `POST /v1/crypto-funding-spread` | `scan_crypto_funding_spread` | `$0.005` | Global spot vs Upbit KRW spread (bps) & annualized perp funding yield |
| `POST /agents/domain-ai-readiness-pack` | Whole-Job Agent | `$0.050` | Full domain AI-readiness audit + drop-in remediation bundle |
| `POST /agents/kbeauty-arbitrage-dossier` | Whole-Job Agent | `$0.050` | Korean SKU arbitrage & US pricing margin dossier |
| `POST /agents/youtube-packaging-surgery` | Whole-Job Agent | `$0.050` | Full channel packaging leak & title rewrite dossier |

## Docker & Claude Desktop / Cursor MCP Setup

```bash
docker build -t signalforge-b2a-mcp .
echo '{"jsonrpc":"2.0","id":1,"method":"tools/list","params":{}}' | docker run -i --rm signalforge-b2a-mcp
```

```json
{
  "mcpServers": {
    "signalforge-b2a": {
      "command": "node",
      "args": ["bin/signalforge-mcp.mjs"],
      "env": { "SIGNALFORGE_TRIAL": "1" }
    }
  }
}
```
