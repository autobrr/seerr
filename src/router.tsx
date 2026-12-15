import App from '@app/App';
import Custom404 from '@app/pages/404';
import IndexPage from '@app/pages/index';
import LoginPage from '@app/pages/login';
import { getBaseUrl } from '@app/utils/baseUrl';
import { loadPageData } from '@app/utils/documentData';
import type { Collection } from '@server/models/Collection';
import type { MovieDetails } from '@server/models/Movie';
import type { TvDetails } from '@server/models/Tv';
import type { RouteComponent } from '@tanstack/react-router';
import {
  createRootRoute,
  createRoute,
  createRouter,
  lazyRouteComponent,
} from '@tanstack/react-router';

type Search = Record<string, string | undefined>;

const rootRoute = createRootRoute({
  component: App,
  notFoundComponent: Custom404,
  validateSearch: (search): Search => search as Search,
});

const r = <TPath extends string>(path: TPath, component: RouteComponent) =>
  createRoute({
    getParentRoute: () => rootRoute,
    path,
    component,
  });

const lazy = <TPath extends string>(
  path: TPath,
  loader: () => Promise<{ default: RouteComponent }>
) => r(path, lazyRouteComponent(loader));

/**
 * A page that needs data before it renders. The data is requested once per
 * visit to the page, alongside the page's code, and the page keeps it fresh
 * from there.
 */
const lazyWithData = <TPath extends string, TData>(
  path: TPath,
  loader: () => Promise<{ default: RouteComponent }>,
  url: (id: string) => string
) =>
  createRoute({
    getParentRoute: () => rootRoute,
    path,
    component: lazyRouteComponent(loader),
    loader: ({ params }) =>
      loadPageData<TData>(url(Object.values<string>(params)[0])),
    staleTime: Infinity,
    gcTime: 0,
  });

const routeTree = rootRoute.addChildren([
  r('/', IndexPage),
  r('/404', Custom404),
  r('/login', LoginPage),
  lazy('/blocklist', () => import('@app/pages/blocklist')),
  lazyWithData<'/collection/$collectionId', Collection>(
    '/collection/$collectionId',
    () => import('@app/pages/collection/[collectionId]'),
    (collectionId) => `/api/v1/collection/${collectionId}`
  ),
  lazy('/discover/movies', () => import('@app/pages/discover/movies')),
  lazy(
    '/discover/movies/genre/$genreId',
    () => import('@app/pages/discover/movies/genre/[genreId]')
  ),
  lazy(
    '/discover/movies/genres',
    () => import('@app/pages/discover/movies/genres')
  ),
  lazy(
    '/discover/movies/keyword',
    () => import('@app/pages/discover/movies/keyword')
  ),
  lazy(
    '/discover/movies/language/$language',
    () => import('@app/pages/discover/movies/language/[language]')
  ),
  lazy(
    '/discover/movies/studio/$studioId',
    () => import('@app/pages/discover/movies/studio/[studioId]')
  ),
  lazy(
    '/discover/movies/upcoming',
    () => import('@app/pages/discover/movies/upcoming')
  ),
  lazy('/discover/trending', () => import('@app/pages/discover/trending')),
  lazy('/discover/tv', () => import('@app/pages/discover/tv')),
  lazy(
    '/discover/tv/genre/$genreId',
    () => import('@app/pages/discover/tv/genre/[genreId]')
  ),
  lazy('/discover/tv/genres', () => import('@app/pages/discover/tv/genres')),
  lazy('/discover/tv/keyword', () => import('@app/pages/discover/tv/keyword')),
  lazy(
    '/discover/tv/language/$language',
    () => import('@app/pages/discover/tv/language/[language]')
  ),
  lazy(
    '/discover/tv/network/$networkId',
    () => import('@app/pages/discover/tv/network/[networkId]')
  ),
  lazy(
    '/discover/tv/upcoming',
    () => import('@app/pages/discover/tv/upcoming')
  ),
  lazy('/discover/watchlist', () => import('@app/pages/discover/watchlist')),
  lazy('/issues', () => import('@app/pages/issues')),
  lazy('/issues/$issueId', () => import('@app/pages/issues/[issueId]')),
  lazy('/login/plex/loading', () => import('@app/pages/login/plex/loading')),
  lazyWithData<'/movie/$movieId', MovieDetails>(
    '/movie/$movieId',
    () => import('@app/pages/movie/[movieId]'),
    (movieId) => `/api/v1/movie/${movieId}`
  ),
  lazy('/movie/$movieId/cast', () => import('@app/pages/movie/[movieId]/cast')),
  lazy('/movie/$movieId/crew', () => import('@app/pages/movie/[movieId]/crew')),
  lazy(
    '/movie/$movieId/recommendations',
    () => import('@app/pages/movie/[movieId]/recommendations')
  ),
  lazy(
    '/movie/$movieId/similar',
    () => import('@app/pages/movie/[movieId]/similar')
  ),
  lazy('/person/$personId', () => import('@app/pages/person/[personId]')),
  lazy('/profile', () => import('@app/pages/profile')),
  lazy('/profile/settings', () => import('@app/pages/profile/settings')),
  lazy(
    '/profile/settings/linked-accounts',
    () => import('@app/pages/profile/settings/linked-accounts')
  ),
  lazy(
    '/profile/settings/main',
    () => import('@app/pages/profile/settings/main')
  ),
  lazy(
    '/profile/settings/notifications/discord',
    () => import('@app/pages/profile/settings/notifications/discord')
  ),
  lazy(
    '/profile/settings/notifications/email',
    () => import('@app/pages/profile/settings/notifications/email')
  ),
  lazy(
    '/profile/settings/notifications/pushbullet',
    () => import('@app/pages/profile/settings/notifications/pushbullet')
  ),
  lazy(
    '/profile/settings/notifications/pushover',
    () => import('@app/pages/profile/settings/notifications/pushover')
  ),
  lazy(
    '/profile/settings/notifications/telegram',
    () => import('@app/pages/profile/settings/notifications/telegram')
  ),
  lazy(
    '/profile/settings/notifications/webpush',
    () => import('@app/pages/profile/settings/notifications/webpush')
  ),
  lazy(
    '/profile/settings/password',
    () => import('@app/pages/profile/settings/password')
  ),
  lazy(
    '/profile/settings/permissions',
    () => import('@app/pages/profile/settings/permissions')
  ),
  lazy('/profile/watchlist', () => import('@app/pages/profile/watchlist')),
  lazy('/requests', () => import('@app/pages/requests')),
  lazy('/resetpassword', () => import('@app/pages/resetpassword')),
  lazy('/resetpassword/$guid', () => import('@app/pages/resetpassword/[guid]')),
  lazy('/search', () => import('@app/pages/search')),
  lazy('/settings', () => import('@app/pages/settings')),
  lazy('/settings/about', () => import('@app/pages/settings/about')),
  lazy('/settings/jellyfin', () => import('@app/pages/settings/jellyfin')),
  lazy('/settings/jobs', () => import('@app/pages/settings/jobs')),
  lazy('/settings/logs', () => import('@app/pages/settings/logs')),
  lazy('/settings/main', () => import('@app/pages/settings/main')),
  lazy('/settings/metadata', () => import('@app/pages/settings/metadata')),
  lazy('/settings/network', () => import('@app/pages/settings/network')),
  lazy(
    '/settings/notifications/discord',
    () => import('@app/pages/settings/notifications/discord')
  ),
  lazy(
    '/settings/notifications/email',
    () => import('@app/pages/settings/notifications/email')
  ),
  lazy(
    '/settings/notifications/gotify',
    () => import('@app/pages/settings/notifications/gotify')
  ),
  lazy(
    '/settings/notifications/ntfy',
    () => import('@app/pages/settings/notifications/ntfy')
  ),
  lazy(
    '/settings/notifications/pushbullet',
    () => import('@app/pages/settings/notifications/pushbullet')
  ),
  lazy(
    '/settings/notifications/pushover',
    () => import('@app/pages/settings/notifications/pushover')
  ),
  lazy(
    '/settings/notifications/slack',
    () => import('@app/pages/settings/notifications/slack')
  ),
  lazy(
    '/settings/notifications/telegram',
    () => import('@app/pages/settings/notifications/telegram')
  ),
  lazy(
    '/settings/notifications/webhook',
    () => import('@app/pages/settings/notifications/webhook')
  ),
  lazy(
    '/settings/notifications/webpush',
    () => import('@app/pages/settings/notifications/webpush')
  ),
  lazy('/settings/plex', () => import('@app/pages/settings/plex')),
  lazy('/settings/services', () => import('@app/pages/settings/services')),
  lazy('/settings/users', () => import('@app/pages/settings/users')),
  lazy('/setup', () => import('@app/pages/setup')),
  lazyWithData<'/tv/$tvId', TvDetails>(
    '/tv/$tvId',
    () => import('@app/pages/tv/[tvId]'),
    (tvId) => `/api/v1/tv/${tvId}`
  ),
  lazy('/tv/$tvId/cast', () => import('@app/pages/tv/[tvId]/cast')),
  lazy('/tv/$tvId/crew', () => import('@app/pages/tv/[tvId]/crew')),
  lazy(
    '/tv/$tvId/recommendations',
    () => import('@app/pages/tv/[tvId]/recommendations')
  ),
  lazy('/tv/$tvId/similar', () => import('@app/pages/tv/[tvId]/similar')),
  lazy('/users', () => import('@app/pages/users')),
  lazy('/users/$userId', () => import('@app/pages/users/[userId]')),
  lazy(
    '/users/$userId/requests',
    () => import('@app/pages/users/[userId]/requests')
  ),
  lazy(
    '/users/$userId/settings',
    () => import('@app/pages/users/[userId]/settings')
  ),
  lazy(
    '/users/$userId/settings/linked-accounts',
    () => import('@app/pages/users/[userId]/settings/linked-accounts')
  ),
  lazy(
    '/users/$userId/settings/main',
    () => import('@app/pages/users/[userId]/settings/main')
  ),
  lazy(
    '/users/$userId/settings/notifications/discord',
    () => import('@app/pages/users/[userId]/settings/notifications/discord')
  ),
  lazy(
    '/users/$userId/settings/notifications/email',
    () => import('@app/pages/users/[userId]/settings/notifications/email')
  ),
  lazy(
    '/users/$userId/settings/notifications/pushbullet',
    () => import('@app/pages/users/[userId]/settings/notifications/pushbullet')
  ),
  lazy(
    '/users/$userId/settings/notifications/pushover',
    () => import('@app/pages/users/[userId]/settings/notifications/pushover')
  ),
  lazy(
    '/users/$userId/settings/notifications/telegram',
    () => import('@app/pages/users/[userId]/settings/notifications/telegram')
  ),
  lazy(
    '/users/$userId/settings/notifications/webpush',
    () => import('@app/pages/users/[userId]/settings/notifications/webpush')
  ),
  lazy(
    '/users/$userId/settings/password',
    () => import('@app/pages/users/[userId]/settings/password')
  ),
  lazy(
    '/users/$userId/settings/permissions',
    () => import('@app/pages/users/[userId]/settings/permissions')
  ),
  lazy(
    '/users/$userId/watchlist',
    () => import('@app/pages/users/[userId]/watchlist')
  ),
]);

export const router = createRouter({
  routeTree,
  basepath: getBaseUrl() || '/',
  scrollRestoration: true,
  // Search params are plain strings, as they are in the URL
  parseSearch: (searchStr) =>
    Object.fromEntries(new URLSearchParams(searchStr)),
  stringifySearch: (search) => {
    const params = new URLSearchParams();
    for (const [key, value] of Object.entries(search)) {
      if (value !== undefined && value !== null && value !== '') {
        params.set(key, String(value));
      }
    }
    const searchStr = params.toString();
    return searchStr ? `?${searchStr}` : '';
  },
});

declare module '@tanstack/react-router' {
  interface Register {
    router: typeof router;
  }
}
