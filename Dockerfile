FROM node:24-bookworm-slim AS build

ARG COMMIT_TAG
ENV COMMIT_TAG=${COMMIT_TAG}
ENV PNPM_HOME="/pnpm"
ENV PATH="$PNPM_HOME:$PATH"

RUN apt-get update && apt-get install -y --no-install-recommends \
    ca-certificates \
    curl \
    python3 \
    make \
    g++ \
  && rm -rf /var/lib/apt/lists/* \
  && corepack enable

WORKDIR /app
COPY . .

# Build sqlite3 from source: the upstream prebuilds need glibc 2.38 and
# bookworm ships 2.36.
RUN --mount=type=cache,id=pnpm,target=/pnpm/store \
    npm_config_build_from_source=true CYPRESS_INSTALL_BINARY=0 COREPACK_ENABLE_DOWNLOAD_PROMPT=0 pnpm install --frozen-lockfile

RUN pnpm build:sea

FROM debian:bookworm-slim

ARG COMMIT_TAG
ENV NODE_ENV=production
ENV COMMIT_TAG=${COMMIT_TAG}
ENV CONFIG_DIRECTORY=/app/config

RUN apt-get update && apt-get install -y --no-install-recommends \
    ca-certificates \
    tzdata \
  && rm -rf /var/lib/apt/lists/* \
  && groupadd --gid 1000 node \
  && useradd --uid 1000 --gid node --shell /bin/sh --create-home node \
  && mkdir -p /app/config \
  && touch /app/config/DOCKER \
  && chown -R node:node /app

USER node:node
WORKDIR /app

COPY --chown=node:node --from=build /app/dist/sea/seerr /app/seerr

EXPOSE 5055

ENTRYPOINT ["/app/seerr"]
