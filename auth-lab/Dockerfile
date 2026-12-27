FROM node:24-bookworm-slim@sha256:57701ab7c5e907b8a28c043c4ae5dad66156fc2016bc05602f07d688cf2c0202
WORKDIR /app
RUN chown node:node /app
USER node
COPY --chown=node:node package.json package-lock.json ./
COPY --chown=node:node apps/api/package.json apps/api/package.json
COPY --chown=node:node apps/web/package.json apps/web/package.json
COPY --chown=node:node packages/contracts/package.json packages/contracts/package.json
COPY --chown=node:node packages/tokens/package.json packages/tokens/package.json
COPY --chown=node:node packages/ui-web/package.json packages/ui-web/package.json
COPY --chown=node:node packages/telemetry/package.json packages/telemetry/package.json
RUN npm ci --no-audit --no-fund
COPY --chown=node:node . .
