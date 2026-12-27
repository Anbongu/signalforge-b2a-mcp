# SignalForge 8-in-1 B2A Intelligence MCP & 1-Line Google CSE Drop-In

[![Anbongu/signalforge-b2a-mcp MCP server](https://glama.ai/mcp/servers/Anbongu/signalforge-b2a-mcp/badges/score.svg)](https://glama.ai/mcp/servers/Anbongu/signalforge-b2a-mcp/score)

> **1-Line Drop-In Replacement for the Google Custom Search JSON API (`googleapis.com/customsearch/v1`, shutting down Jan 1, 2027)** plus 8 read-only B2A intelligence engines over **MCP JSON-RPC 2.0**, **OpenAPI 3.1**, and **x402 v2 Base Mainnet USDC** (`$0.005-$0.015/call`, `$0.00` on empty hits).

- **1-Line Migration Guide & Live Tester**: https://signalforge-b2a.vercel.app/migrate-google-cse
- **Live Gateway**: https://signalforge-b2a.vercel.app
- **Live Domain & YouTube Diagnostic Foundry**: https://signalforge-store.vercel.app
- **MCP Streamable HTTP Endpoint**: `POST https://signalforge-b2a.vercel.app/mcp`
- **x402 Manifest**: https://signalforge-b2a.vercel.app/.well-known/x402.json
- **A2A Agent Card**: https://signalforge-b2a.vercel.app/.well-known/agent-card.json
- **OpenAPI 3.1**: https://signalforge-b2a.vercel.app/openapi.json

## 1-Line Google Custom Search JSON API Migration (Before Jan 1, 2027)

Swap ONLY the hostname while keeping your existing `q`, `num`, `cx`, `siteSearch`, and `items[].{title, link, displayLink, snippet}` parser unchanged:

```diff
- GET https://www.googleapis.com/customsearch/v1?key=AIza...&q=Model+Context+Protocol&num=5
+ GET https://signalforge-b2a.vercel.app/customsearch/v1?key=AIza...&q=Model+Context+Protocol&num=5
```

- **Python (`requests`)**: swap `https://www.googleapis.com/customsearch/v1` to `https://signalforge-b2a.vercel.app/customsearch/v1`.
- **Node.js / TypeScript (`fetch`)**: swap the base URL only; `data.items` matches `customsearch#search`.
- **LangChain (`GoogleSearchAPIWrapper`)**: route your search wrapper endpoint or use the `google_custom_search_dropin` MCP tool.
- **n8n / Make**: replace only the URL host in your HTTP Request node.
- **Pricing**: 5 free daily migration checks with any legacy `key=AIza...`, `$0.005 USDC` per hit via x402 on Base Mainnet (`eip155:8453`, `0xF8F8dc6f19d367F945ae086c73a88bfb7953f2BD`), or `$19` 30-day unlimited Pro key (card/invoice waitlist available for teams without a crypto wallet at `/migrate-google-cse`).

## 9 Mounted Read-Only MCP Tools

| MCP Tool | Endpoint | Price (Base USDC) | Purpose |
| --- | --- | --- | --- |
| `google_custom_search_dropin` | `GET /customsearch/v1` | `$0.005` | Exact `customsearch#search` Google CSE drop-in |
| `search_structured_web_tech` | `POST /v1/web-search-refugee` | `$0.005` | Deduplicated multi-source web, HN & Wiki search |
| `audit_b2a_geo_readiness` | `POST /v1/b2a-geo-audit` | `$0.015` | AI crawler (`GPTBot`/`ClaudeBot`), `llms.txt` & JSON-LD audit |
| `analyze_youtube_outlier_leaks` | `POST /v1/yt-outlier-leak` | `$0.015` | YouTube Atom XML outlier & packaging leak diagnostics |
| `inspect_shopify_store_signals` | `POST /v1/shopify-signals` | `$0.015` | Shopify `/products.json` SKU pricing, stock & pixels |
| `parse_sec_form_d_funding` | `POST /v1/sec-form-d` | `$0.005` | SEC EDGAR Form D XML funding round parser |
| `search_uspto_patent_signals` | `POST /v1/uspto-patents` | `$0.005` | USPTO / OpenAlex innovation patent filing search |
| `search_naver_shopping_en` | `POST /v1/naver-shopping-en` | `$0.005` | Korean commerce normalized to English USD spreads |
| `scan_crypto_funding_spread` | `POST /v1/crypto-funding-spread` | `$0.005` | Global spot vs Upbit KRW spread & perp funding yield |

## Docker, Verification & MCP Client Configuration

```bash
npm test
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
