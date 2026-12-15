import type { DocumentData } from '@server/interfaces/api/documentInterfaces';
import {
  getCollectionDetails,
  getCurrentUser,
  getMovieDetails,
  getPublicSettings,
  getTvDetails,
} from '@server/lib/pageData';
import logger from '@server/logger';
import type { Request, RequestHandler } from 'express';
import path from 'path';

/**
 * Serves the HTML document for every page of the single page app.
 *
 * The client renders the pages, but the decisions that have to be made
 * before any HTML is sent are made here: redirecting to setup or login,
 * and embedding the data the first render needs (public settings, the
 * current user, and the details for movie, series and collection pages).
 */

export const DOCUMENT_DATA_KEY = '__SEERR_DATA__';

const isAuthPath = (pathname: string, names: string) =>
  new RegExp(`^/(${names})(/|$)`).test(pathname);

export const getDocumentRedirect = (
  pathname: string,
  {
    initialized,
    authenticated,
  }: { initialized: boolean; authenticated: boolean }
): string | undefined => {
  if (!initialized) {
    return isAuthPath(pathname, 'setup|login/plex') ? undefined : '/setup';
  }

  if (authenticated) {
    return isAuthPath(pathname, 'setup|login') ? '/' : undefined;
  }

  return isAuthPath(pathname, 'login|setup|resetpassword')
    ? undefined
    : '/login';
};

interface PageDataRoute {
  pattern: RegExp;
  url: (id: string) => string;
  load: (
    id: number,
    options: Parameters<typeof getMovieDetails>[1]
  ) => Promise<unknown>;
}

const pageDataRoutes: PageDataRoute[] = [
  {
    pattern: /^\/movie\/(\d+)\/?$/,
    url: (id) => `/api/v1/movie/${id}`,
    load: getMovieDetails,
  },
  {
    pattern: /^\/tv\/(\d+)\/?$/,
    url: (id) => `/api/v1/tv/${id}`,
    load: getTvDetails,
  },
  {
    pattern: /^\/collection\/(\d+)\/?$/,
    url: (id) => `/api/v1/collection/${id}`,
    load: getCollectionDetails,
  },
];

/**
 * How long the document waits for page data. Past this the document is
 * finished without it and the client requests the data itself.
 */
const PAGE_DATA_TIMEOUT_MS = 5000;

const loadPageData = async (req: Request): Promise<DocumentData['page']> => {
  for (const route of pageDataRoutes) {
    const match = req.path.match(route.pattern);
    if (!match) {
      continue;
    }

    try {
      const data = await Promise.race([
        route.load(Number(match[1]), { user: req.user, language: req.locale }),
        new Promise<undefined>((resolve) => {
          setTimeout(resolve, PAGE_DATA_TIMEOUT_MS);
        }),
      ]);

      return data ? { url: route.url(match[1]), data } : undefined;
    } catch (e) {
      // The client retries the request and shows the error page if it fails again
      logger.debug('Something went wrong retrieving page data', {
        label: 'Document',
        errorMessage: e.message,
        path: req.path,
      });
      return undefined;
    }
  }

  return undefined;
};

const escapeHtml = (value: string) =>
  value
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');

/** Serializes data so it can sit inside an inline script element. */
export const serializeForScript = (data: unknown): string =>
  JSON.stringify(data).replace(
    /[<>&\u2028\u2029]/g,
    (char) => `\\u${char.charCodeAt(0).toString(16).padStart(4, '0')}`
  );

interface ManifestChunk {
  file: string;
  isEntry?: boolean;
  imports?: string[];
}

export type ViteManifest = Record<string, ManifestChunk>;

const PAGES_PREFIX = 'src/pages/';
const LOCALES_PREFIX = 'src/i18n/locale/';

const localeFileName = (locale: string): string => {
  switch (locale) {
    case 'zh-CN':
      return 'zh_Hans';
    case 'zh-TW':
      return 'zh_Hant';
    default:
      return locale.replace('-', '_');
  }
};

/**
 * Finds the lazily loaded chunks a page will import, so the document can
 * ask the browser to fetch them alongside the entry script instead of
 * after it has run. Pages are matched by their file name, which follows
 * the route (`src/pages/movie/[movieId]/index.tsx` is `/movie/:movieId`).
 * A page that is not found only loses the hint.
 */
export const createPreloadResolver = (manifest: ViteManifest) => {
  const collect = (key: string, into: Set<string>) => {
    const chunk = manifest[key];
    if (!chunk || into.has(chunk.file)) {
      return;
    }
    into.add(chunk.file);
    chunk.imports?.forEach((imported) => collect(imported, into));
  };

  const entryFiles = new Set<string>();
  Object.keys(manifest)
    .filter((key) => manifest[key].isEntry)
    .forEach((key) => collect(key, entryFiles));

  const pages = Object.keys(manifest)
    .filter((key) => key.startsWith(PAGES_PREFIX) && key.endsWith('.tsx'))
    .map((key) => {
      const route = key
        .slice(PAGES_PREFIX.length - 1, -'.tsx'.length)
        .replace(/\/index$/, '');
      return {
        key,
        dynamicSegments: (route.match(/\[[^\]]+\]/g) ?? []).length,
        pattern: new RegExp(
          `^${route
            .split(/\[[^\]]+\]/)
            .map((part) => part.replace(/[.*+?^${}()|\\]/g, '\\$&'))
            .join('[^/]+')}/?$`
        ),
      };
    })
    .sort((a, b) => a.dynamicSegments - b.dynamicSegments);

  return (pathname: string, locale: string): string[] => {
    const files = new Set<string>();
    const page = pages.find(({ pattern }) => pattern.test(pathname || '/'));

    if (page) {
      collect(page.key, files);
    }
    collect(`${LOCALES_PREFIX}${localeFileName(locale || 'en')}.json`, files);

    return [...files].filter((file) => !entryFiles.has(file));
  };
};

interface DocumentHandlerOptions {
  baseUrl: string;
  /** Returns the HTML template, or undefined when the client is not built. */
  getTemplate: (req: Request) => Promise<string | undefined>;
  resolvePreloads?: ReturnType<typeof createPreloadResolver>;
}

export const createDocumentHandler = ({
  baseUrl,
  getTemplate,
  resolvePreloads,
}: DocumentHandlerOptions): RequestHandler => {
  return async (req, res, next) => {
    if (path.extname(req.path) || !req.accepts('html')) {
      return next();
    }

    try {
      const settings = getPublicSettings(req.user);
      const redirect = getDocumentRedirect(req.path, {
        initialized: settings.initialized,
        authenticated: !!req.user,
      });

      if (redirect) {
        return res.redirect(307, `${baseUrl}${redirect}`);
      }

      const template = await getTemplate(req);
      if (!template) {
        return res.status(503).send('Client build not available');
      }

      // Start on the page data before anything is sent, then send the head
      // so the browser downloads the scripts while the data is loading.
      const pageData = loadPageData(req);
      const user = req.user ? await getCurrentUser(req.user.id) : undefined;

      const preloads = (resolvePreloads?.(req.path, req.locale ?? 'en') ?? [])
        .map(
          (file) =>
            `<link rel="modulepreload" crossorigin href="${baseUrl}/${file}">`
        )
        .join('');

      const bodyEnd = template.lastIndexOf('</body>');
      const head = template
        .slice(0, bodyEnd)
        .replace(
          /<title>[^<]*<\/title>/,
          `<title>${escapeHtml(settings.applicationTitle)}</title>`
        )
        .replace('</head>', `${preloads}</head>`);

      res.status(200);
      res.setHeader('Content-Type', 'text/html; charset=utf-8');
      res.setHeader(
        'Cache-Control',
        'private, no-cache, no-store, max-age=0, must-revalidate'
      );
      res.write(head);

      const data: DocumentData = { settings, user, page: await pageData };

      res.end(
        `<script>window.${DOCUMENT_DATA_KEY} = ${serializeForScript(data)};</script>${template.slice(bodyEnd)}`
      );
    } catch (e) {
      if (res.headersSent) {
        logger.error('Failed to finish the HTML document', {
          label: 'Document',
          errorMessage: e.message,
        });
        return res.end();
      }
      next(e);
    }
  };
};
