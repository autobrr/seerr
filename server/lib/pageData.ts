import { getMetadataProvider } from '@server/api/metadata';
import TheMovieDb from '@server/api/themoviedb';
import { ANIME_KEYWORD_ID } from '@server/api/themoviedb/constants';
import type { TmdbKeyword } from '@server/api/themoviedb/interfaces';
import { MediaType } from '@server/constants/media';
import { getRepository } from '@server/datasource';
import Media from '@server/entity/Media';
import { User } from '@server/entity/User';
import { Watchlist } from '@server/entity/Watchlist';
import type { PublicSettingsResponse } from '@server/interfaces/api/settingsInterfaces';
import { getSettings } from '@server/lib/settings';
import logger from '@server/logger';
import type { Collection } from '@server/models/Collection';
import { mapCollection } from '@server/models/Collection';
import type { MovieDetails } from '@server/models/Movie';
import { mapMovieDetails } from '@server/models/Movie';
import type { TvDetails } from '@server/models/Tv';
import { mapTvDetails } from '@server/models/Tv';
import validator from 'validator';

/**
 * Data that both the JSON API and the HTML document handler serve. The API
 * routes return it as JSON, and the document handler embeds it in the page
 * so the client can render without a second round trip.
 */

interface DetailsOptions {
  user?: User;
  language?: string;
}

export const getMovieDetails = async (
  movieId: number,
  { user, language }: DetailsOptions
): Promise<MovieDetails> => {
  const tmdb = new TheMovieDb();

  const tmdbMovie = await tmdb.getMovie({ movieId, language });

  const media = await Media.getMedia(tmdbMovie.id, MediaType.MOVIE);

  const onUserWatchlist = await getRepository(Watchlist).exist({
    where: {
      tmdbId: movieId,
      mediaType: MediaType.MOVIE,
      requestedBy: {
        id: user?.id,
      },
    },
  });

  const data = mapMovieDetails(tmdbMovie, media?.filter(user), onUserWatchlist);

  // TMDB issue where it doesnt fallback to English when no overview is available in requested locale.
  if (!data.overview) {
    const tvEnglish = await tmdb.getMovie({ movieId });
    data.overview = tvEnglish.overview;
  }

  return data;
};

export const getTvDetails = async (
  tvId: number,
  { user, language }: DetailsOptions
): Promise<TvDetails> => {
  const tmdb = new TheMovieDb();

  const tmdbTv = await tmdb.getTvShow({ tvId });
  const metadataProvider = tmdbTv.keywords.results.some(
    (keyword: TmdbKeyword) => keyword.id === ANIME_KEYWORD_ID
  )
    ? await getMetadataProvider('anime')
    : await getMetadataProvider('tv');
  const tv = await metadataProvider.getTvShow({ tvId, language });
  const media = await Media.getMedia(tv.id, MediaType.TV);

  const onUserWatchlist = await getRepository(Watchlist).exist({
    where: {
      tmdbId: tvId,
      mediaType: MediaType.TV,
      requestedBy: {
        id: user?.id,
      },
    },
  });

  const data = mapTvDetails(tv, media?.filter(user), onUserWatchlist);

  // TMDB issue where it doesnt fallback to English when no overview is available in requested locale.
  if (!data.overview) {
    const tvEnglish = await metadataProvider.getTvShow({ tvId });
    data.overview = tvEnglish.overview;
  }

  return data;
};

export const getCollectionDetails = async (
  collectionId: number,
  { user, language }: DetailsOptions
): Promise<Collection> => {
  const tmdb = new TheMovieDb();

  const collection = await tmdb.getCollection({ collectionId, language });

  const media = await Media.getRelatedMedia(
    user,
    collection.parts.map((part) => ({
      tmdbId: part.id,
      mediaType: MediaType.MOVIE,
    })),
    { includeActiveRequest: true }
  );

  return mapCollection(collection, media);
};

export const getPublicSettings = (user?: User): PublicSettingsResponse => {
  const settings = getSettings();

  if (!(user?.settings?.notificationTypes.webpush ?? true)) {
    return { ...settings.fullPublicSettings, enablePushRegistration: false };
  }

  return settings.fullPublicSettings;
};

export const getCurrentUser = async (userId: number) => {
  const user = await getRepository(User).findOneOrFail({
    where: { id: userId },
  });

  // check if email is required in settings and if user has an valid email
  const settings = getSettings();
  if (
    settings.notifications.agents.email.options.userEmailRequired &&
    !validator.isEmail(user.email, { require_tld: false })
  ) {
    user.warnings.push('userEmailRequired');
    logger.warn(`User ${user.username} has no valid email address`);
  }

  return {
    ...user.toJSON(),
    settings: user.settings && {
      locale: user.settings.locale,
      discoverRegion: user.settings.discoverRegion,
      streamingRegion: user.settings.streamingRegion,
      originalLanguage: user.settings.originalLanguage,
      notificationTypes: user.settings.notificationTypes,
      watchlistSyncMovies: user.settings.watchlistSyncMovies,
      watchlistSyncTv: user.settings.watchlistSyncTv,
    },
  };
};
