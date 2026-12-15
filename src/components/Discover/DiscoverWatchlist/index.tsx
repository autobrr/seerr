import Header from '@app/components/Common/Header';
import Link from '@app/components/Common/Link';
import ListView from '@app/components/Common/ListView';
import PageTitle from '@app/components/Common/PageTitle';
import useDiscover from '@app/hooks/useDiscover';
import { useUser } from '@app/hooks/useUser';
import ErrorPage from '@app/pages/_error';
import defineMessages from '@app/utils/defineMessages';
import type { WatchlistItem } from '@server/interfaces/api/discoverInterfaces';
import { useLocation, useParams } from '@tanstack/react-router';
import { useIntl } from 'react-intl';

const messages = defineMessages('components.Discover.DiscoverWatchlist', {
  discoverwatchlist: 'Your Watchlist',
  watchlist: 'Plex Watchlist',
});

const DiscoverWatchlist = () => {
  const intl = useIntl();
  const { userId } = useParams({ strict: false });
  const pathname = useLocation({ select: (location) => location.pathname });
  const { user } = useUser({
    id: Number(userId),
  });
  const { user: currentUser } = useUser();

  const {
    isLoadingInitialData,
    isEmpty,
    isLoadingMore,
    isReachingEnd,
    titles,
    fetchMore,
    error,
    mutate,
  } = useDiscover<WatchlistItem>(
    `/api/v1/${
      pathname.startsWith('/profile')
        ? `user/${currentUser?.id}`
        : userId
          ? `user/${userId}`
          : 'discover'
    }/watchlist`
  );

  if (error) {
    return <ErrorPage statusCode={500} />;
  }

  const title = intl.formatMessage(
    userId ? messages.watchlist : messages.discoverwatchlist
  );

  return (
    <>
      <PageTitle title={[title, userId ? user?.displayName : '']} />
      <div className="mb-5 mt-1">
        <Header
          subtext={
            userId ? (
              <Link href={`/users/${user?.id}`} className="hover:underline">
                {user?.displayName}
              </Link>
            ) : (
              ''
            )
          }
        >
          {title}
        </Header>
      </div>
      <ListView
        plexItems={titles}
        isEmpty={isEmpty}
        isLoading={
          isLoadingInitialData || (isLoadingMore && (titles?.length ?? 0) > 0)
        }
        isReachingEnd={isReachingEnd}
        onScrollBottom={fetchMore}
        mutateParent={mutate}
      />
    </>
  );
};

export default DiscoverWatchlist;
