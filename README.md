<p align="center">
<img src="./public/logo_full.svg" alt="Seerr" style="margin: 20px 0;">
</p>
<p align="center">
<img src="https://github.com/autobrr/seerr/actions/workflows/release.yml/badge.svg" alt="Seerr Release" />
<img src="https://github.com/autobrr/seerr/actions/workflows/ci.yml/badge.svg" alt="Seerr CI" />
<a href="https://github.com/autobrr/seerr/blob/develop/LICENSE"><img src="https://img.shields.io/github/license/autobrr/seerr" alt="License" /></a>
</p>

> [!NOTE]
> This is an **autobrr** fork of [seerr-team/seerr](https://github.com/seerr-team/seerr). It retains full compatibility with upstream Seerr while replacing Next.js with a Vite SPA + Express 5 backend, adding runtime base URL support, and shipping standalone single-binary builds.

**Seerr** is a free and open source software application for managing requests for your media library. It integrates with the media server of your choice: [Jellyfin](https://jellyfin.org), [Plex](https://plex.tv), and [Emby](https://emby.media/). In addition, it integrates with your existing services, such as **[Sonarr](https://sonarr.tv/)** and **[Radarr](https://radarr.video/)**.

## What's Different in This Fork

- **Runtime Base URL Support**: Host Seerr under any subpath (e.g. `BASE_URL=/seerr` or `--base-url /seerr`) at runtime with no rebuild required. Covers API routes, Swagger UI, image/avatar proxies, session/CSRF cookie scoping, PWA manifest, and the service worker.
- **No Next.js — Vite + TanStack Router SPA & Express 5**: Replaced Next.js SSR with a Vite + React + TanStack Router SPA served directly by the Express 5 API backend, featuring lazy-loaded route code-splitting, faster builds, and simpler deployment. The server still redirects to setup and login before any HTML is sent, and embeds the settings, the signed in user and the movie, series or collection details in the document, so a page renders without waiting on a second round of requests.
- **Single-Binary Releases & Slim Docker Image**: Distributed as standalone executables (Linux x64/arm64, macOS arm64, Windows x64) via Node.js SEA with no external `node_modules` required, Go-style CLI flags (`--port`, `--host`, `--base-url`, `--config`, `--version`, `--help`), and a minimal container image published to `ghcr.io/autobrr/seerr`.

### Quick Start (Single Binary)

```bash
# Run with defaults (port 5055, ./config)
./seerr

# Run behind a subpath with custom port and config directory
./seerr --port 5055 --base-url /seerr --config /path/to/config

# Equivalent environment variables
PORT=5055 BASE_URL=/seerr CONFIG_DIRECTORY=/path/to/config ./seerr
```

### Quick Start (Docker)

```bash
docker run -d \
  --name seerr \
  -p 5055:5055 \
  -e BASE_URL=/seerr \
  -v /path/to/config:/app/config \
  ghcr.io/autobrr/seerr:develop
```

## Current Features

- Full Jellyfin/Emby/Plex integration including authentication with user import & management.
- Support for **PostgreSQL** and **SQLite** databases.
- Supports Movies, Shows and Mixed Libraries.
- Ability to change email addresses for SMTP purposes.
- Easy integration with your existing services. Currently, Seerr supports Sonarr and Radarr. More to come!
- Jellyfin/Emby/Plex library scan, to keep track of the titles which are already available.
- Customizable request system, which allows users to request individual seasons or movies in a friendly, easy-to-use interface.
- Incredibly simple request management UI. Don't dig through the app to simply approve recent requests!
- Granular permission system.
- Support for various notification agents.
- Mobile-friendly design, for when you need to approve requests on the go!
- Support for watchlisting & blocklisting media.

## Getting Started

For general Seerr configuration and usage documentation, see the upstream docs:

https://docs.seerr.dev/getting-started/

## Preview

<img src="./public/preview.jpg" alt="Seerr application preview" />

## Migrating from Overseerr/Jellyseerr to Seerr

Read the [release announcement](https://docs.seerr.dev/blog/seerr-release) to learn what Seerr means for Jellyseerr and Overseerr users.

Please follow the [migration guide](https://docs.seerr.dev/migration-guide) for detailed instructions on migrating from Overseerr or Jellyseerr.

## API Documentation

You can access the API documentation from your local Seerr install at `http://localhost:5055/api-docs` (or `http://localhost:5055<BASE_URL>/api-docs` when using a base URL).

## Contributing

Check out the [Contribution Guide](./CONTRIBUTING.md) and [Code of Conduct](./CODE_OF_CONDUCT.md) to get started.
