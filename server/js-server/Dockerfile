FROM node:22-alpine

ENV NODE_ENV=production

WORKDIR /app

COPY --chown=node:node package.json package-lock.json ./
RUN npm ci --omit=dev --no-audit --no-fund \
    && npm cache clean --force

COPY --chown=node:node server.js ./
COPY --chown=node:node helpers ./helpers
COPY --chown=node:node middleware ./middleware

USER node

EXPOSE 8080

CMD ["node", "server.js"]
