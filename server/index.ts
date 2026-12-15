import csurf from '@dr.pogodin/csurf';
import PlexAPI from '@server/api/plexapi';
import dataSource, { getRepository } from '@server/datasource';
import DiscoverSlider from '@server/entity/DiscoverSlider';
import { Session } from '@server/entity/Session';
import { User } from '@server/entity/User';
import { initI18n } from '@server/i18n';
import { startJobs } from '@server/job/schedule';
import {
  createDocumentHandler,
  createPreloadResolver,
} from '@server/lib/document';
import notificationManager from '@server/lib/notifications';
import DiscordAgent from '@server/lib/notifications/agents/discord';
import EmailAgent from '@server/lib/notifications/agents/email';
import GotifyAgent from '@server/lib/notifications/agents/gotify';
import NtfyAgent from '@server/lib/notifications/agents/ntfy';
import PushbulletAgent from '@server/lib/notifications/agents/pushbullet';
import PushoverAgent from '@server/lib/notifications/agents/pushover';
import SlackAgent from '@server/lib/notifications/agents/slack';
import TelegramAgent from '@server/lib/notifications/agents/telegram';
import WebhookAgent from '@server/lib/notifications/agents/webhook';
import WebPushAgent from '@server/lib/notifications/agents/webpush';
import checkOverseerrMerge from '@server/lib/overseerrMerge';
import { getSettings } from '@server/lib/settings';
import logger from '@server/logger';
import { checkUser } from '@server/middleware/auth';
import clearCookies from '@server/middleware/clearcookies';
import routes from '@server/routes';
import avatarproxy from '@server/routes/avatarproxy';
import imageproxy from '@server/routes/imageproxy';
import { appDataPermissions } from '@server/utils/appDataVolume';
import { getAppVersion } from '@server/utils/appVersion';
import { getBaseUrl, renderIndexHtml } from '@server/utils/baseUrl';
import '@server/utils/cliArgs';
import createCustomProxyAgent, {
  setForceIpv4First,
} from '@server/utils/customProxyAgent';
import { isPgsql } from '@server/utils/dbType';
import { initDemoData } from '@server/utils/demoMode';
import { initializeDnsCache } from '@server/utils/dnsCache';
import restartFlag from '@server/utils/restartFlag';
import { resolveRuntimePath } from '@server/utils/seaRuntime';
import '@server/utils/userAgent';
import { getClientIp } from '@supercharge/request-ip';
import { TypeormStore } from 'connect-typeorm/out';
import cookieParser from 'cookie-parser';
import type { NextFunction, Request, RequestHandler, Response } from 'express';
import express from 'express';
import * as OpenApiValidator from 'express-openapi-validator';
import type { Store } from 'express-session';
import session from 'express-session';
import fs from 'fs/promises';
import http from 'http';
import yaml from 'js-yaml';
import path from 'path';
import swaggerUi from 'swagger-ui-express';

const API_SPEC_PATH = resolveRuntimePath(
  'seerr-api.yml',
  path.join(__dirname, '../seerr-api.yml')
);
const CLIENT_DIST_PATH = resolveRuntimePath(
  'client',
  path.join(__dirname, 'client')
);

logger.info(`Starting Seerr version ${getAppVersion()}`);
const dev = process.env.NODE_ENV !== 'production';

if (!appDataPermissions()) {
  logger.error(
    'Something went wrong while checking config folder! Please ensure the config folder is set up properly.\nhttps://docs.seerr.dev/getting-started'
  );
}

interface ViteModule {
  createServer: (config: Record<string, unknown>) => Promise<{
    middlewares: RequestHandler;
    config: { root: string };
    transformIndexHtml: (url: string, html: string) => Promise<string>;
  }>;
}

async function startServer(): Promise<void> {
  // Run Overseerr to Seerr migration
  await checkOverseerrMerge();

  const dbConnection = dataSource.isInitialized
    ? dataSource
    : await dataSource.initialize();

  // Run migrations in production
  if (process.env.NODE_ENV === 'production') {
    if (isPgsql) {
      await dbConnection.runMigrations();
    } else {
      await dbConnection.query('PRAGMA foreign_keys=OFF');
      await dbConnection.runMigrations();
      await dbConnection.query('PRAGMA foreign_keys=ON');
    }
  }

  // Load Settings
  const settings = await getSettings().load();
  restartFlag.initializeSettings(settings);

  initI18n();

  setForceIpv4First(settings.network.forceIpv4First);

  // Add DNS caching
  if (settings.network.dnsCache?.enabled) {
    initializeDnsCache({
      forceMinTtl: settings.network.dnsCache.forceMinTtl,
      forceMaxTtl: settings.network.dnsCache.forceMaxTtl,
    });
  }

  // Register HTTP proxy
  if (settings.network.proxy.enabled) {
    await createCustomProxyAgent(
      settings.network.proxy,
      settings.network.forceIpv4First
    );
  }

  // Migrate library types
  if (settings.plex.libraries.length > 1 && !settings.plex.libraries[0].type) {
    const userRepository = getRepository(User);
    const admin = await userRepository.findOne({
      select: { id: true, plexToken: true },
      where: { id: 1 },
    });

    if (admin) {
      logger.info('Migrating Plex libraries to include media type', {
        label: 'Settings',
      });

      const plexapi = new PlexAPI({ plexToken: admin.plexToken });

      try {
        await plexapi.syncLibraries();
      } catch {
        // Leave the existing libraries untouched so the migration retries on
        // the next startup instead of discarding the user's configuration
        logger.warn(
          'Failed to migrate Plex libraries; will retry on next startup',
          { label: 'Settings' }
        );
      }
    }
  }

  // Register Notification Agents
  notificationManager.registerAgents([
    new DiscordAgent(),
    new EmailAgent(),
    new GotifyAgent(),
    new NtfyAgent(),
    new PushbulletAgent(),
    new PushoverAgent(),
    new SlackAgent(),
    new TelegramAgent(),
    new WebhookAgent(),
    new WebPushAgent(),
  ]);

  const userRepository = getRepository(User);
  const totalUsers = await userRepository.count();
  if (totalUsers > 0) {
    startJobs();
  } else {
    logger.info(
      `Skipping starting the scheduled jobs as we have no Plex/Jellyfin/Emby servers setup yet`,
      {
        label: 'Server',
      }
    );
  }

  // Bootstrap Discovery Sliders
  await DiscoverSlider.bootstrapSliders();

  const baseUrl = getBaseUrl();
  const cookiePath = baseUrl || '/';
  if (baseUrl) {
    logger.info(`Using base URL: ${baseUrl}`, { label: 'Server' });
  }

  const server = express();
  if (settings.network.trustProxy) {
    server.enable('trust proxy');
  }
  server.use(cookieParser());
  server.use(express.json());
  server.use(express.urlencoded({ extended: true }));
  server.use((req, _res, next) => {
    try {
      const descriptor = Object.getOwnPropertyDescriptor(req, 'ip');
      if (descriptor?.writable === true) {
        Object.defineProperty(req, 'ip', {
          ...descriptor,
          value: getClientIp(req) ?? '',
        });
      }
    } catch (e) {
      logger.error('Failed to attach the ip to the request', {
        label: 'Middleware',
        message: (e as Error).message,
      });
    } finally {
      next();
    }
  });

  const appRouter = express.Router();

  if (settings.network.csrfProtection) {
    appRouter.use(
      csurf({
        cookie: {
          httpOnly: true,
          sameSite: true,
          secure: !dev,
          key: '_csrf',
          path: cookiePath,
        },
      })
    );
    appRouter.use((req, res, next) => {
      res.cookie('XSRF-TOKEN', req.csrfToken(), {
        sameSite: true,
        secure: !dev,
        path: cookiePath,
      });
      next();
    });
  }

  const sessionRespository = getRepository(Session);
  const sessionMiddleware = session({
    secret: settings.sessionSecret,
    resave: false,
    saveUninitialized: false,
    cookie: {
      maxAge: 1000 * 60 * 60 * 24 * 30,
      httpOnly: true,
      sameSite: settings.network.csrfProtection ? 'strict' : 'lax',
      secure: 'auto',
      path: cookiePath,
    },
    store: new TypeormStore({
      cleanupLimit: 2,
      ttl: 60 * 60 * 24 * 30,
    }).connect(sessionRespository) as Store,
  });
  appRouter.use('/api', sessionMiddleware);
  const apiSpecContent = await fs.readFile(API_SPEC_PATH, 'utf-8');
  const apiDocs = yaml.load(apiSpecContent) as Record<string, unknown>;
  const swaggerDocs = baseUrl
    ? { ...apiDocs, servers: [{ url: `${baseUrl}/api/v1` }] }
    : apiDocs;
  appRouter.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerDocs));
  appRouter.use(
    OpenApiValidator.middleware({
      apiSpec: swaggerDocs as Parameters<
        typeof OpenApiValidator.middleware
      >[0]['apiSpec'],
      validateRequests: true,
    })
  );
  appRouter.use((_req, res, next) => {
    const original = res.json;
    res.json = function jsonp(json) {
      return original.call(this, JSON.parse(JSON.stringify(json)));
    };
    next();
  });

  if (process.env.UNSAFE_DO_NOT_USE_DEMO === 'true') {
    logger.info('Demo mode enabled, seeding database with demo data');
    await initDemoData(appRouter as unknown as express.Express);
  }

  appRouter.use('/api/v1', routes);
  appRouter.use('/api', (_req, res) => {
    res.status(404).json({ message: 'Not Found' });
  });

  appRouter.use('/imageproxy', clearCookies, imageproxy);
  appRouter.use('/avatarproxy', clearCookies, avatarproxy);

  const httpServer = http.createServer(server);
  let getTemplate: (req: Request) => Promise<string | undefined>;
  let resolvePreloads: ReturnType<typeof createPreloadResolver> | undefined;

  if (dev) {
    // Vite compiles the client on request and the document is built from
    // the source index.html, so development goes through the same handler
    // as production. Vite is a development dependency, so it is only
    // loaded here.
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const { createServer } = require('vite') as ViteModule;
    const vite = await createServer({
      base: `${baseUrl}/`,
      appType: 'custom',
      server: { middlewareMode: true, hmr: { server: httpServer } },
    });
    server.use(vite.middlewares);

    getTemplate = async (req) =>
      renderIndexHtml(
        await vite.transformIndexHtml(
          req.originalUrl,
          await fs.readFile(path.join(vite.config.root, 'index.html'), 'utf-8')
        ),
        baseUrl
      );
  } else {
    appRouter.use(
      '/assets',
      express.static(path.join(CLIENT_DIST_PATH, 'assets'), {
        maxAge: '1y',
        immutable: true,
      })
    );
    appRouter.use(
      express.static(CLIENT_DIST_PATH, {
        index: false,
      })
    );

    let indexHtml: string | undefined;
    try {
      indexHtml = renderIndexHtml(
        await fs.readFile(path.join(CLIENT_DIST_PATH, 'index.html'), 'utf-8'),
        baseUrl
      );
    } catch {
      logger.warn('Client index.html not found in dist/client', {
        label: 'Server',
      });
    }
    try {
      resolvePreloads = createPreloadResolver(
        JSON.parse(
          await fs.readFile(
            path.join(CLIENT_DIST_PATH, '.vite/manifest.json'),
            'utf-8'
          )
        )
      );
    } catch {
      // Pages still work without the manifest, they only lose preloading
    }

    getTemplate = async () => indexHtml;
  }

  appRouter.get(
    '*path',
    sessionMiddleware,
    checkUser,
    createDocumentHandler({ baseUrl, getTemplate, resolvePreloads })
  );

  if (baseUrl) {
    server.get(baseUrl, (req, res, next) => {
      if (
        req.originalUrl === baseUrl ||
        req.originalUrl.startsWith(`${baseUrl}?`)
      ) {
        const query = req.originalUrl.slice(baseUrl.length);
        return res.redirect(302, `${baseUrl}/${query}`);
      }
      next();
    });
    server.use(baseUrl, appRouter);
  } else {
    server.use(appRouter);
  }
  server.use(
    (
      err: { status: number; message: string; errors: string[] },
      _req: Request,
      res: Response,
      next: NextFunction
    ) => {
      if (res.headersSent) {
        return next(err);
      }
      // format error
      res.status(err.status || 500).json({
        message: err.message,
        errors: err.errors,
      });
    }
  );

  const port = Number(process.env.PORT) || 5055;
  const host = process.env.HOST;
  const onListening = () => {
    logger.info(`Server ready on ${host ? `${host} ` : ''}port ${port}`, {
      label: 'Server',
    });
  };
  if (host) {
    httpServer.listen(port, host, onListening);
  } else {
    httpServer.listen(port, onListening);
  }
  httpServer.on('error', (err) => {
    logger.error('Failed to start server', {
      label: 'Server',
      message: err.message,
    });
    process.exit(1);
  });
}

startServer().catch((err) => {
  logger.error(err.stack);
  process.exit(1);
});
