import csurf from '@dr.pogodin/csurf';
import PlexAPI from '@server/api/plexapi';
import dataSource, { getRepository } from '@server/datasource';
import DiscoverSlider from '@server/entity/DiscoverSlider';
import { Session } from '@server/entity/Session';
import { User } from '@server/entity/User';
import { initI18n } from '@server/i18n';
import { startJobs } from '@server/job/schedule';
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
import clearCookies from '@server/middleware/clearcookies';
import routes from '@server/routes';
import avatarproxy from '@server/routes/avatarproxy';
import imageproxy from '@server/routes/imageproxy';
import { appDataPermissions } from '@server/utils/appDataVolume';
import { getAppVersion } from '@server/utils/appVersion';
import { getBaseUrl, renderIndexHtml } from '@server/utils/baseUrl';
import createCustomProxyAgent, {
  setForceIpv4First,
} from '@server/utils/customProxyAgent';
import { isPgsql } from '@server/utils/dbType';
import { initDemoData } from '@server/utils/demoMode';
import { initializeDnsCache } from '@server/utils/dnsCache';
import restartFlag from '@server/utils/restartFlag';
import '@server/utils/userAgent';
import { getClientIp } from '@supercharge/request-ip';
import { TypeormStore } from 'connect-typeorm/out';
import cookieParser from 'cookie-parser';
import type { NextFunction, Request, Response } from 'express';
import express from 'express';
import * as OpenApiValidator from 'express-openapi-validator';
import type { Store } from 'express-session';
import session from 'express-session';
import fs from 'fs/promises';
import yaml from 'js-yaml';
import path from 'path';
import swaggerUi from 'swagger-ui-express';

const API_SPEC_PATH = path.join(__dirname, '../seerr-api.yml');
const CLIENT_DIST_PATH = path.join(__dirname, 'client');

logger.info(`Starting Seerr version ${getAppVersion()}`);
const dev = process.env.NODE_ENV !== 'production';

if (!appDataPermissions()) {
  logger.error(
    'Something went wrong while checking config folder! Please ensure the config folder is set up properly.\nhttps://docs.seerr.dev/getting-started'
  );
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
    if (
      settings.plex.libraries.length > 1 &&
      !settings.plex.libraries[0].type
    ) {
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
    appRouter.use(
      '/api',
      session({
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
      })
    );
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

    let indexHtml: string | null = null;
    try {
      const rawIndexHtml = await fs.readFile(
        path.join(CLIENT_DIST_PATH, 'index.html'),
        'utf-8'
      );
      indexHtml = renderIndexHtml(rawIndexHtml, baseUrl);
    } catch {
      if (!dev) {
        logger.warn('Client index.html not found in dist/client', {
          label: 'Server',
        });
      }
    }

    appRouter.get('*path', (req, res, next) => {
      if (req.path.startsWith('/api/')) {
        return next();
      }
      if (!indexHtml) {
        return res.status(503).send('Client build not available');
      }
      res.setHeader('Cache-Control', 'no-cache');
      res.setHeader('Content-Type', 'text/html; charset=utf-8');
      res.send(indexHtml);
    });

    if (baseUrl) {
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
    let httpServer;
    if (host) {
      httpServer = server.listen(port, host, () => {
        logger.info(`Server ready on ${host} port ${port}`, {
          label: 'Server',
        });
      });
    } else {
      httpServer = server.listen(port, () => {
        logger.info(`Server ready on port ${port}`, {
          label: 'Server',
        });
      });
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
