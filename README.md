# SignalForge 8-in-1 B2A Intelligence MCP & x402 v2 Server

> **Drop-in replacement for the Google Custom Search JSON API (sunsetting Jan 1, 2027)** plus 7 pure-HTTP B2A intelligence engines over **MCP JSON-RPC 2.0**, **OpenAPI 3.1**, and **x402 v2 USDC** (Base & Solana, `$0.00` on empty/no-hit responses).

- **Live Gateway**: https://signalforge-b2a.vercel.app
- **MCP Endpoint**: `POST https://signalforge-b2a.vercel.app/mcp`
- **x402 Manifest**: https://signalforge-b2a.vercel.app/.well-known/x402.json
- **A2A Agent Card**: https://signalforge-b2a.vercel.app/.well-known/agent-card.json
- **OpenAPI 3.1**: https://signalforge-b2a.vercel.app/openapi.json
- **Digital Kits Store**: https://signalforge-store.vercel.app

## 3-Line Google Custom Search (CSE) Migration

```bash
# Free daily trial (3 billable hits/day, $0 on empty results):
curl -X POST "https://signalforge-b2a.vercel.app/v1/web-search-refugee?trial=1" \
  -H "Content-Type: application/json" \
  -d '{"query":"Model Context Protocol authentication","maxResults":5}'
```

For autonomous AI agents, call `POST https://signalforge-b2a.vercel.app/v1/web-search-refugee` without `?trial=1` to receive a standard **x402 v2 `HTTP 402`** challenge (`$0.03 USDC` on Base `eip155:8453` or Solana Mainnet, settling only after a billable hit via `https://facilitator.payai.network`).

## 8 Mounted Intelligence Tools + 3 Whole-Job Agents

| Endpoint | MCP Tool | Price (x402 USDC) | Use Case |
| --- | --- | --- | --- |
| `POST /v1/web-search-refugee` | `search_structured_web_tech` | `$0.03` | Google Custom Search JSON API sunset drop-in replacement |
| `POST /v1/b2a-geo-audit` | `audit_b2a_geo_readiness` | `$0.03` | AI crawler (GPTBot/ClaudeBot), `llms.txt`, JSON-LD audit + patches |
| `POST /v1/yt-outlier-leak` | `analyze_youtube_outlier_leaks` | `$0.03` | YouTube Atom XML outlier multiplier & packaging leak analysis |
| `POST /v1/shopify-signals` | `inspect_shopify_store_signals` | `$0.03` | Shopify `/products.json` pricing, stock, Meta Pixel & Klaviyo signals |
| `POST /v1/sec-form-d` | `parse_sec_form_d_funding` | `$0.03` | SEC EDGAR Form D XML funding round parser (Crunchbase alternative) |
| `POST /v1/uspto-patents` | `search_uspto_patent_signals` | `$0.03` | USPTO / OpenAlex innovation patent filing search (PatentsView replacement) |
| `POST /v1/naver-shopping-en` | `search_naver_shopping_en` | `$0.03` | Korean Naver Shopping normalized to English USD arbitrage spreads |
| `POST /v1/crypto-funding-spread` | `scan_crypto_funding_spread` | `$0.03` | Global spot vs Upbit KRW spread (bps) & annualized perp funding yield |
| `POST /agents/domain-ai-readiness-pack` | Whole-Job Agent | `$0.05` | Full domain AI-readiness audit + drop-in remediation bundle |
| `POST /agents/kbeauty-arbitrage-dossier` | Whole-Job Agent | `$0.05` | Korean SKU arbitrage & US pricing margin dossier |
| `POST /agents/youtube-packaging-surgery` | Whole-Job Agent | `$0.05` | Full channel packaging leak & title rewrite dossier |

## Zero-KYC Instant Unlimited Pro API Key (`$19 USDC` / 30 days)

Send `$19 USDC` via x402 or Base `X-Payment-Tx` to `POST https://signalforge-b2a.vercel.app/x402/unlock-pro-key` to receive an instant stateless `sf_live_u1_*` unlimited API key.

## Claude Desktop / Cursor MCP Configuration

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
