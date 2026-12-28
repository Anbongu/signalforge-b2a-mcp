# Changelog

All notable changes to `signalforge-b2a-mcp` are documented in this file.

## [4.2.0] - 2026-12-28

### Added
- Zero-install 1-command CLI modes (`audit <domain>` and `cse-test "<query>"`) alongside unchanged zero-egress MCP `2025-06-18` stdio mode.
- Stack-specific Google CSE migration guides (Python, LangChain, Node.js, n8n, LlamaIndex) and instant $19 Card / Apple Pay 30-day unlimited Pro Key checkout alongside Base Mainnet x402 USDC.

## [4.1.1] - 2026-12-27

### Added
- Offline-safe MCP `2025-06-18` stdio introspection (`initialize`, `ping`, `tools/list`, `prompts/list`, `resources/list`) with zero outbound network calls during schema discovery.
- Full MCP tool annotations (`readOnlyHint`, `destructiveHint`, `idempotentHint`, `openWorldHint`) and strict `additionalProperties: false` parameter schemas across all 9 tools including `google_custom_search_dropin`.
- Automated smoke test suite (`npm test`), non-root Docker execution (`USER node`), `SECURITY.md`, GitHub Actions CI, and GitHub OIDC auto-publishing workflow for the Official MCP Registry (`registry.modelcontextprotocol.io`).

### Changed
- Standardized payment rails exclusively on Base Mainnet (`eip155:8453`) USDC watch-only payout (`0xF8F8dc6f19d367F945ae086c73a88bfb7953f2BD`) and retired legacy Solana references.
- Silenced stdout responses on JSON-RPC notifications (`notifications/initialized`) for strict stdio client compatibility.

## [4.1.0] - 2026-12-27

### Added
- 1-line Google Custom Search JSON API drop-in endpoint (`/customsearch/v1`) ahead of the Jan 1, 2027 shutdown.
- Root `Dockerfile`, `glama.json`, and `server.json` manifest.
