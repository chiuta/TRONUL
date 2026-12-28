# TRONUL — server Node.js fără dependențe + PWA single-file
# Apache-2.0 — Alexio
#
#   docker build -t tronul .
#   docker run -d --name tronul -p 8787:8787 -v tronul-data:/app/data tronul
#   docker run -d --name tronul-demo -p 8787:8787 -e TRONUL_DEMO=1 tronul

FROM node:24-alpine

LABEL org.opencontainers.image.title="TRONUL" \
      org.opencontainers.image.description="Map of public toilets in Romania, free and paid, with community reports (server + PWA)" \
      org.opencontainers.image.source="https://github.com/chiuta/TRONUL" \
      org.opencontainers.image.licenses="Apache-2.0" \
      org.opencontainers.image.authors="Alexio <alexio@trom.tf>"

ENV NODE_ENV=production PORT=8787 HOST=0.0.0.0 TRONUL_DATA=/app/data/tronul-data.json TRONUL_PUBLIC=/app/public
WORKDIR /app
COPY package.json LICENSE NOTICE ./
COPY server/ ./server/
COPY public/ ./public/
COPY surse/moderare.json ./surse/
RUN mkdir -p /app/data && chown -R node:node /app
VOLUME ["/app/data"]
USER node
EXPOSE 8787
HEALTHCHECK --interval=30s --timeout=5s --start-period=10s --retries=3 CMD wget -qO- http://127.0.0.1:8787/health >/dev/null 2>&1 || exit 1
CMD ["node", "server/server.js"]
