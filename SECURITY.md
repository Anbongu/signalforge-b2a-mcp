# Security Policy

## Supported Versions

| Version | Supported |
| --- | --- |
| 4.1.x | Yes |
| < 4.1 | No |

## Security Model

- **Zero local filesystem access**: `bin/signalforge-mcp.mjs` never reads local credentials, SSH keys, browser cookies, or disk files.
- **Zero network activity during introspection**: `initialize`, `ping`, `notifications/*`, `tools/list`, `prompts/list`, and `resources/list` execute strictly in-memory with zero outbound HTTP calls.
- **Non-root container execution**: The official `Dockerfile` runs as the unprivileged `node` user on `node:22-alpine`.
- **Read-only tools**: All 9 exposed MCP tools carry `readOnlyHint: true` and `destructiveHint: false`.
- **Watch-only payment rails**: Payments settle directly on Base Mainnet (`eip155:8453`) USDC to `0xF8F8dc6f19d367F945ae086c73a88bfb7953f2BD` with no custody of user funds or private keys.

## Reporting a Vulnerability

Email `contentninja.official@gmail.com` with subject `[SECURITY] signalforge-b2a-mcp`. We acknowledge reports within 24 hours.
