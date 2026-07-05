# Build context is the repo root (see docker-compose.yml).
FROM node:22-alpine

RUN corepack enable
WORKDIR /app

# Install workspace dependencies (leverages the committed lockfile).
COPY pnpm-workspace.yaml package.json pnpm-lock.yaml .npmrc ./
COPY packages/tsconfig/package.json ./packages/tsconfig/
COPY packages/db/package.json ./packages/db/
COPY packages/ui/package.json ./packages/ui/
COPY packages/api-client/package.json ./packages/api-client/
COPY apps/api/package.json ./apps/api/
COPY apps/web/package.json ./apps/web/
RUN pnpm install --frozen-lockfile

# Copy the rest of the source and generate TSOA routes/spec.
COPY . .
RUN pnpm --filter @cookbook/api routes

ENV NODE_ENV=production
EXPOSE 4000
CMD ["pnpm", "--filter", "@cookbook/api", "start"]
