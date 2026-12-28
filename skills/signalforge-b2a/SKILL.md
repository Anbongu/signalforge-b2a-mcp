---
name: signalforge-b2a
description: 1-line Google Custom Search JSON API drop-in replacement ahead of the Jan 1, 2027 shutdown, plus Domain AI-Search/GEO Audit, YouTube Packaging Leak Audit, and 8 read-only B2A intelligence endpoints via CLI, HTTP, MCP, or x402 Base USDC.
---

# SignalForge B2A & Google Custom Search Drop-In Skill

Use this skill whenever a developer, operator, or autonomous agent needs to:

1. **Migrate off Google Custom Search JSON API (`googleapis.com/customsearch/v1`) before Jan 1, 2027** without rewriting parsers (`customsearch#search`, `items[].{title, link, displayLink, snippet}`).
2. **Audit any domain for AI-search visibility** (`GPTBot`, `ClaudeBot`, `PerplexityBot`, `robots.txt`, `/llms.txt`, and JSON-LD schema gaps).
3. **Audit a YouTube channel for packaging & outlier view leaks** (median vs top outlier spread and title/hook diagnostics).
4. **Query 8 read-only B2A intelligence feeds** (structured web search, Shopify store signals, SEC EDGAR Form D filings, USPTO/OpenAlex patents, Naver Shopping USD spreads, crypto spot/perp spreads).

---

## 1. Zero-Install 1-Command Terminal Checks

Run immediately without installing packages:

```bash
# Test 1-line Google Custom Search JSON API drop-in compatibility live
npx -y github:Anbongu/signalforge-b2a-mcp cse-test "Model Context Protocol"

# Audit any website for AI crawler blocks, /llms.txt, and JSON-LD readiness
npx -y github:Anbongu/signalforge-b2a-mcp audit example.com
```

---

## 2. 1-Line Google Custom Search JSON API Host Swap (Python, Node, LangChain, n8n, LlamaIndex)

Keep existing `q`, `num`, `cx`, `siteSearch`, and response parsing code intact; swap only the hostname:

```diff
- https://www.googleapis.com/customsearch/v1?key=AIza...&q=Model+Context+Protocol&num=5
+ https://signalforge-b2a.vercel.app/customsearch/v1?key=AIza...&q=Model+Context+Protocol&num=5
```

Framework migration guides & interactive live schema tester:
- Main Migration Hub: https://signalforge-b2a.vercel.app/migrate-google-cse
- Python (`requests` / `google-api-python-client`): https://signalforge-b2a.vercel.app/migrate-google-cse/python-google-api-client
- LangChain (`GoogleSearchAPIWrapper`): https://signalforge-b2a.vercel.app/migrate-google-cse/langchain-google-search-wrapper
- Node.js / TypeScript (`googleapis` / `fetch`): https://signalforge-b2a.vercel.app/migrate-google-cse/nodejs-googleapis-customsearch
- n8n / Make (`HTTP Request`): https://signalforge-b2a.vercel.app/migrate-google-cse/n8n-make-http-customsearch
- LlamaIndex (`GoogleSearchToolSpec`): https://signalforge-b2a.vercel.app/migrate-google-cse/llamaindex-google-search-tool

---

## 3. Quota, Instant Card Pro Key ($19 / 30 Days), and Autonomous x402 Base USDC

- **Free Migration Tier**: Any existing `key=AIza...` automatically receives 5 free daily live migration calls (`$0.00` on empty hits).
- **Instant Unlimited 30-Day Pro API Key ($19 via Card / Apple Pay)**:
  - Open https://signalforge-b2a.vercel.app/migrate-google-cse or call `POST https://signalforge-b2a.vercel.app/v1/cse-card-checkout` with `{"email":"dev@yourcompany.com"}` to receive a live Stripe/Polar checkout URL.
  - Returns an active `sf_live_u1_*` key covering `/customsearch/v1` and all 8 B2A endpoints immediately after checkout.
- **Autonomous Machine-to-Machine Settlement (x402 v2 on Base Mainnet `eip155:8453`)**:
  - Pay per request (`$0.005-$0.015 USDC`) with zero signup using the standard `402 Payment Required` flow (`/.well-known/x402.json`).

---

## 4. Available Read-Only HTTP & MCP Endpoints (`https://signalforge-b2a.vercel.app`)

| Tool / Route | Method & Path | Cost (x402 / Pro Key) | Output |
| --- | --- | --- | --- |
| `google_custom_search_dropin` | `GET /customsearch/v1` | `$0.005` / Included | `customsearch#search` JSON (`items[]`) |
| `search_structured_web_tech` | `POST /v1/web-search-refugee` | `$0.005` / Included | Deduplicated web, HN, and Wikipedia results |
| `audit_b2a_geo_readiness` | `POST /v1/b2a-geo-audit` | `$0.015` / Included | AI crawler blocks, `llms.txt`, JSON-LD score |
| `analyze_youtube_outlier_leaks` | `POST /v1/yt-outlier-leak` | `$0.015` / Included | Channel outlier ratio and title/hook leak signals |
| `inspect_shopify_store_signals` | `POST /v1/shopify-signals` | `$0.015` / Included | Shopify SKU pricing, stock, and pixel telemetry |
| `parse_sec_form_d_funding` | `POST /v1/sec-form-d` | `$0.005` / Included | Parsed SEC EDGAR Form D financing filings |
| `search_uspto_patent_signals` | `POST /v1/uspto-patents` | `$0.005` / Included | USPTO & OpenAlex patent search results |
| `search_naver_shopping_en` | `POST /v1/naver-shopping-en` | `$0.005` / Included | Korean commerce normalized to English USD spreads |
| `scan_crypto_funding_spread` | `POST /v1/crypto-funding-spread` | `$0.005` / Included | Global spot vs KRW spread and perp funding yield |

## 5. MCP Server Installation

```json
{
  "mcpServers": {
    "signalforge-b2a": {
      "command": "npx",
      "args": ["-y", "github:Anbongu/signalforge-b2a-mcp"],
      "env": { "SIGNALFORGE_TRIAL": "1" }
    }
  }
}
```
