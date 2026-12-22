FROM node:24-bookworm-slim AS workspace
WORKDIR /app
COPY package.json package-lock.json ./
COPY apps/api/package.json apps/api/package.json
COPY apps/web/package.json apps/web/package.json
COPY packages/contracts/package.json packages/contracts/package.json
COPY packages/tokens/package.json packages/tokens/package.json
COPY packages/ui-web/package.json packages/ui-web/package.json
COPY packages/telemetry/package.json packages/telemetry/package.json
RUN npm ci
COPY --chown=node:node . .
RUN chown -R node:node /app
USER node
FROM workspace AS api
RUN npm run build -w @clubefa/api
CMD ["npm","run","start","-w","@clubefa/api"]
FROM workspace AS web
ENV NEXT_TELEMETRY_DISABLED=1
RUN npm run build -w @clubefa/web
CMD ["npm","run","start","-w","@clubefa/web"]
FROM workspace AS storybook
RUN npm run build:storybook
CMD ["npm","run","storybook"]
