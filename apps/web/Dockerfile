# Build context is the repo root (see docker-compose.yml).
FROM node:22-alpine

RUN corepack enable
WORKDIR /app

COPY pnpm-workspace.yaml package.json pnpm-lock.yaml .npmrc ./
COPY packages/tsconfig/package.json ./packages/tsconfig/
COPY packages/db/package.json ./packages/db/
COPY packages/ui/package.json ./packages/ui/
COPY packages/api-client/package.json ./packages/api-client/
COPY apps/api/package.json ./apps/api/
COPY apps/web/package.json ./apps/web/
RUN pnpm install --frozen-lockfile

COPY . .

# The typed client is generated from the API's OpenAPI spec.
RUN pnpm --filter @cookbook/api routes && pnpm --filter @cookbook/api-client generate

# Placeholders so module-load (auth adapter) succeeds during build; real values
# are injected at runtime via docker-compose. Pages are dynamic — no DB is hit here.
ENV DATABASE_URL=postgresql://build:build@localhost:5432/build \
    AUTH_SECRET=build-time-placeholder-secret-0000000000 \
    NEXT_TELEMETRY_DISABLED=1 \
    NODE_ENV=production
RUN pnpm --filter @cookbook/web build

EXPOSE 3000
CMD ["pnpm", "--filter", "@cookbook/web", "start"]
