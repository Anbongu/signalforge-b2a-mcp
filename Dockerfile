FROM node:22-alpine

LABEL org.opencontainers.image.source="https://github.com/Anbongu/signalforge-b2a-mcp"
LABEL org.opencontainers.image.description="SignalForge 8-in-1 B2A Intelligence MCP & 1-Line Google Custom Search Drop-In Server"
LABEL org.opencontainers.image.licenses="MIT"

WORKDIR /app

COPY --chown=node:node package.json package-lock.json server.json glama.json smithery.yaml README.md LICENSE SECURITY.md CHANGELOG.md ./
COPY --chown=node:node bin ./bin

USER node

ENV NODE_ENV=production
ENV SIGNALFORGE_GATEWAY_URL=https://signalforge-b2a.vercel.app
ENV SIGNALFORGE_MCP_URL=https://signalforge-b2a.vercel.app/mcp
ENV SIGNALFORGE_TRIAL=1

ENTRYPOINT ["node", "bin/signalforge-mcp.mjs"]
