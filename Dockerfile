FROM node:22-alpine

WORKDIR /app

COPY package.json server.json glama.json smithery.yaml README.md LICENSE ./
COPY bin ./bin

ENV NODE_ENV=production
ENV SIGNALFORGE_MCP_URL=https://signalforge-b2a.vercel.app/mcp
ENV SIGNALFORGE_TRIAL=1

ENTRYPOINT ["node", "bin/signalforge-mcp.mjs"]
