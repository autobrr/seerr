import App from '@app/App';
import Custom404 from '@app/pages/404';
import BlocklistPage from '@app/pages/blocklist';
import CollectionPage from '@app/pages/collection/[collectionId]';
import DiscoverMoviesPage from '@app/pages/discover/movies';
import DiscoverMovieGenrePage from '@app/pages/discover/movies/genre/[genreId]';
import MovieGenresPage from '@app/pages/discover/movies/genres';
import DiscoverMovieKeywordPage from '@app/pages/discover/movies/keyword';
import DiscoverMovieLanguagePage from '@app/pages/discover/movies/language/[language]';
import DiscoverStudioPage from '@app/pages/discover/movies/studio/[studioId]';
import UpcomingMoviesPage from '@app/pages/discover/movies/upcoming';
import TrendingPage from '@app/pages/discover/trending';
import DiscoverTvPage from '@app/pages/discover/tv';
import DiscoverTvGenrePage from '@app/pages/discover/tv/genre/[genreId]';
import TvGenresPage from '@app/pages/discover/tv/genres';
import DiscoverTvKeywordPage from '@app/pages/discover/tv/keyword';
import DiscoverTvLanguagePage from '@app/pages/discover/tv/language/[language]';
import DiscoverNetworkPage from '@app/pages/discover/tv/network/[networkId]';
import UpcomingTvPage from '@app/pages/discover/tv/upcoming';
import DiscoverWatchlistPage from '@app/pages/discover/watchlist';
import IndexPage from '@app/pages/index';
import IssuesPage from '@app/pages/issues';
import IssueDetailsPage from '@app/pages/issues/[issueId]';
import LoginPage from '@app/pages/login';
import PlexLoadingPage from '@app/pages/login/plex/loading';
import MoviePage from '@app/pages/movie/[movieId]';
import MovieCastPage from '@app/pages/movie/[movieId]/cast';
import MovieCrewPage from '@app/pages/movie/[movieId]/crew';
import MovieRecommendationsPage from '@app/pages/movie/[movieId]/recommendations';
import MovieSimilarPage from '@app/pages/movie/[movieId]/similar';
import PersonPage from '@app/pages/person/[personId]';
import ProfilePage from '@app/pages/profile';
import ProfileSettingsPage from '@app/pages/profile/settings';
import ProfileLinkedAccountsPage from '@app/pages/profile/settings/linked-accounts';
import ProfileGeneralSettingsPage from '@app/pages/profile/settings/main';
import ProfileNotificationDiscordPage from '@app/pages/profile/settings/notifications/discord';
import ProfileNotificationEmailPage from '@app/pages/profile/settings/notifications/email';
import ProfileNotificationPushbulletPage from '@app/pages/profile/settings/notifications/pushbullet';
import ProfileNotificationPushoverPage from '@app/pages/profile/settings/notifications/pushover';
import ProfileNotificationTelegramPage from '@app/pages/profile/settings/notifications/telegram';
import ProfileNotificationWebPushPage from '@app/pages/profile/settings/notifications/webpush';
import ProfilePasswordPage from '@app/pages/profile/settings/password';
import ProfilePermissionsPage from '@app/pages/profile/settings/permissions';
import ProfileWatchlistPage from '@app/pages/profile/watchlist';
import RequestsPage from '@app/pages/requests';
import RequestResetLinkPage from '@app/pages/resetpassword';
import ResetPasswordPage from '@app/pages/resetpassword/[guid]';
import SearchPage from '@app/pages/search';
import SettingsPage from '@app/pages/settings';
import SettingsAboutPage from '@app/pages/settings/about';
import SettingsJellyfinPage from '@app/pages/settings/jellyfin';
import SettingsJobsPage from '@app/pages/settings/jobs';
import SettingsLogsPage from '@app/pages/settings/logs';
import SettingsMainPage from '@app/pages/settings/main';
import SettingsMetadataPage from '@app/pages/settings/metadata';
import SettingsNetworkPage from '@app/pages/settings/network';
import SettingsNotificationDiscordPage from '@app/pages/settings/notifications/discord';
import SettingsNotificationEmailPage from '@app/pages/settings/notifications/email';
import SettingsNotificationGotifyPage from '@app/pages/settings/notifications/gotify';
import SettingsNotificationNtfyPage from '@app/pages/settings/notifications/ntfy';
import SettingsNotificationPushbulletPage from '@app/pages/settings/notifications/pushbullet';
import SettingsNotificationPushoverPage from '@app/pages/settings/notifications/pushover';
import SettingsNotificationSlackPage from '@app/pages/settings/notifications/slack';
import SettingsNotificationTelegramPage from '@app/pages/settings/notifications/telegram';
import SettingsNotificationWebhookPage from '@app/pages/settings/notifications/webhook';
import SettingsNotificationWebPushPage from '@app/pages/settings/notifications/webpush';
import SettingsPlexPage from '@app/pages/settings/plex';
import SettingsServicesPage from '@app/pages/settings/services';
import SettingsUsersPage from '@app/pages/settings/users';
import SetupPage from '@app/pages/setup';
import TvPage from '@app/pages/tv/[tvId]';
import TvCastPage from '@app/pages/tv/[tvId]/cast';
import TvCrewPage from '@app/pages/tv/[tvId]/crew';
import TvRecommendationsPage from '@app/pages/tv/[tvId]/recommendations';
import TvSimilarPage from '@app/pages/tv/[tvId]/similar';
import UsersPage from '@app/pages/users';
import UserProfilePage from '@app/pages/users/[userId]';
import UserRequestsPage from '@app/pages/users/[userId]/requests';
import UserSettingsPage from '@app/pages/users/[userId]/settings';
import UserLinkedAccountsPage from '@app/pages/users/[userId]/settings/linked-accounts';
import UserGeneralSettingsPage from '@app/pages/users/[userId]/settings/main';
import UserNotificationDiscordPage from '@app/pages/users/[userId]/settings/notifications/discord';
import UserNotificationEmailPage from '@app/pages/users/[userId]/settings/notifications/email';
import UserNotificationPushbulletPage from '@app/pages/users/[userId]/settings/notifications/pushbullet';
import UserNotificationPushoverPage from '@app/pages/users/[userId]/settings/notifications/pushover';
import UserNotificationTelegramPage from '@app/pages/users/[userId]/settings/notifications/telegram';
import UserNotificationWebPushPage from '@app/pages/users/[userId]/settings/notifications/webpush';
import UserPasswordPage from '@app/pages/users/[userId]/settings/password';
import UserPermissionsPage from '@app/pages/users/[userId]/settings/permissions';
import UserWatchlistPage from '@app/pages/users/[userId]/watchlist';
import type { RouteComponent } from '@tanstack/react-router';
import {
  createRootRoute,
  createRoute,
  createRouter,
} from '@tanstack/react-router';

const rootRoute = createRootRoute({
  component: App,
  notFoundComponent: Custom404,
});

const r = (path: string, component: RouteComponent) =>
  createRoute({
    getParentRoute: () => rootRoute,
    path,
    component,
  });

const routeTree = rootRoute.addChildren([
  r('/', IndexPage),
  r('/404', Custom404),
  r('/blocklist', BlocklistPage),
  r('/collection/$collectionId', CollectionPage),
  r('/discover/movies', DiscoverMoviesPage),
  r('/discover/movies/genre/$genreId', DiscoverMovieGenrePage),
  r('/discover/movies/genres', MovieGenresPage),
  r('/discover/movies/keyword', DiscoverMovieKeywordPage),
  r('/discover/movies/language/$language', DiscoverMovieLanguagePage),
  r('/discover/movies/studio/$studioId', DiscoverStudioPage),
  r('/discover/movies/upcoming', UpcomingMoviesPage),
  r('/discover/trending', TrendingPage),
  r('/discover/tv', DiscoverTvPage),
  r('/discover/tv/genre/$genreId', DiscoverTvGenrePage),
  r('/discover/tv/genres', TvGenresPage),
  r('/discover/tv/keyword', DiscoverTvKeywordPage),
  r('/discover/tv/language/$language', DiscoverTvLanguagePage),
  r('/discover/tv/network/$networkId', DiscoverNetworkPage),
  r('/discover/tv/upcoming', UpcomingTvPage),
  r('/discover/watchlist', DiscoverWatchlistPage),
  r('/issues', IssuesPage),
  r('/issues/$issueId', IssueDetailsPage),
  r('/login', LoginPage),
  r('/login/plex/loading', PlexLoadingPage),
  r('/movie/$movieId', MoviePage),
  r('/movie/$movieId/cast', MovieCastPage),
  r('/movie/$movieId/crew', MovieCrewPage),
  r('/movie/$movieId/recommendations', MovieRecommendationsPage),
  r('/movie/$movieId/similar', MovieSimilarPage),
  r('/person/$personId', PersonPage),
  r('/profile', ProfilePage),
  r('/profile/settings', ProfileSettingsPage),
  r('/profile/settings/linked-accounts', ProfileLinkedAccountsPage),
  r('/profile/settings/main', ProfileGeneralSettingsPage),
  r('/profile/settings/notifications/discord', ProfileNotificationDiscordPage),
  r('/profile/settings/notifications/email', ProfileNotificationEmailPage),
  r(
    '/profile/settings/notifications/pushbullet',
    ProfileNotificationPushbulletPage
  ),
  r(
    '/profile/settings/notifications/pushover',
    ProfileNotificationPushoverPage
  ),
  r(
    '/profile/settings/notifications/telegram',
    ProfileNotificationTelegramPage
  ),
  r('/profile/settings/notifications/webpush', ProfileNotificationWebPushPage),
  r('/profile/settings/password', ProfilePasswordPage),
  r('/profile/settings/permissions', ProfilePermissionsPage),
  r('/profile/watchlist', ProfileWatchlistPage),
  r('/requests', RequestsPage),
  r('/resetpassword', RequestResetLinkPage),
  r('/resetpassword/$guid', ResetPasswordPage),
  r('/search', SearchPage),
  r('/settings', SettingsPage),
  r('/settings/about', SettingsAboutPage),
  r('/settings/jellyfin', SettingsJellyfinPage),
  r('/settings/jobs', SettingsJobsPage),
  r('/settings/logs', SettingsLogsPage),
  r('/settings/main', SettingsMainPage),
  r('/settings/metadata', SettingsMetadataPage),
  r('/settings/network', SettingsNetworkPage),
  r('/settings/notifications/discord', SettingsNotificationDiscordPage),
  r('/settings/notifications/email', SettingsNotificationEmailPage),
  r('/settings/notifications/gotify', SettingsNotificationGotifyPage),
  r('/settings/notifications/ntfy', SettingsNotificationNtfyPage),
  r('/settings/notifications/pushbullet', SettingsNotificationPushbulletPage),
  r('/settings/notifications/pushover', SettingsNotificationPushoverPage),
  r('/settings/notifications/slack', SettingsNotificationSlackPage),
  r('/settings/notifications/telegram', SettingsNotificationTelegramPage),
  r('/settings/notifications/webhook', SettingsNotificationWebhookPage),
  r('/settings/notifications/webpush', SettingsNotificationWebPushPage),
  r('/settings/plex', SettingsPlexPage),
  r('/settings/services', SettingsServicesPage),
  r('/settings/users', SettingsUsersPage),
  r('/setup', SetupPage),
  r('/tv/$tvId', TvPage),
  r('/tv/$tvId/cast', TvCastPage),
  r('/tv/$tvId/crew', TvCrewPage),
  r('/tv/$tvId/recommendations', TvRecommendationsPage),
  r('/tv/$tvId/similar', TvSimilarPage),
  r('/users', UsersPage),
  r('/users/$userId', UserProfilePage),
  r('/users/$userId/requests', UserRequestsPage),
  r('/users/$userId/settings', UserSettingsPage),
  r('/users/$userId/settings/linked-accounts', UserLinkedAccountsPage),
  r('/users/$userId/settings/main', UserGeneralSettingsPage),
  r(
    '/users/$userId/settings/notifications/discord',
    UserNotificationDiscordPage
  ),
  r('/users/$userId/settings/notifications/email', UserNotificationEmailPage),
  r(
    '/users/$userId/settings/notifications/pushbullet',
    UserNotificationPushbulletPage
  ),
  r(
    '/users/$userId/settings/notifications/pushover',
    UserNotificationPushoverPage
  ),
  r(
    '/users/$userId/settings/notifications/telegram',
    UserNotificationTelegramPage
  ),
  r(
    '/users/$userId/settings/notifications/webpush',
    UserNotificationWebPushPage
  ),
  r('/users/$userId/settings/password', UserPasswordPage),
  r('/users/$userId/settings/permissions', UserPermissionsPage),
  r('/users/$userId/watchlist', UserWatchlistPage),
]);

export const router = createRouter({
  routeTree,
  scrollRestoration: true,
});

declare module '@tanstack/react-router' {
  interface Register {
    router: typeof router;
  }
}
