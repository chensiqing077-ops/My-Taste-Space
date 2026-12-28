FROM node:20-alpine

WORKDIR /app
ENV NODE_ENV=production \
    HOST=0.0.0.0 \
    PORT=8787 \
    PACKAGE_ROOT=/app \
    DATA_DIR=/app/data

COPY Travel.html README.md CHANGELOG.md ./
COPY docs ./docs
COPY examples ./examples
COPY server/server.mjs server/package.json server/.env.example ./server/
COPY server/tests ./server/tests

RUN mkdir -p /app/data/uploads /app/data/journals && chown -R node:node /app
USER node

EXPOSE 8787

HEALTHCHECK --interval=30s --timeout=4s --start-period=5s --retries=3 \
  CMD node -e "fetch('http://127.0.0.1:8787/api/health').then(r=>{if(!r.ok)process.exit(1)}).catch(()=>process.exit(1))"

CMD ["node", "server/server.mjs"]
