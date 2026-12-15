/* eslint-disable react-hooks/exhaustive-deps */
import type { Nullable } from '@app/utils/typeHelpers';
import { useLocation, useNavigate, useSearch } from '@tanstack/react-router';
import type { Dispatch, SetStateAction } from 'react';
import { useEffect, useState } from 'react';
import useDebouncedState from './useDebouncedState';

interface LastRoute {
  pathname: string;
  search: Record<string, string | undefined>;
}

interface SearchObject {
  searchValue: string;
  searchOpen: boolean;
  setIsOpen: Dispatch<SetStateAction<boolean>>;
  setSearchValue: Dispatch<SetStateAction<string>>;
  clear: () => void;
}

const useSearchInput = (): SearchObject => {
  const navigate = useNavigate();
  const pathname = useLocation({ select: (location) => location.pathname });
  const search = useSearch({ strict: false });
  const [searchOpen, setIsOpen] = useState(false);
  const [lastRoute, setLastRoute] = useState<Nullable<LastRoute>>(null);
  const [searchValue, debouncedValue, setSearchValue] = useDebouncedState(
    search.query ?? ''
  );

  /**
   * This effect handles routing when the debounced search input
   * value changes.
   *
   * If we are not already on the /search route, then we push
   * in a new route. If we are, then we only replace the history.
   */
  useEffect(() => {
    if (debouncedValue !== '' && searchOpen) {
      if (pathname.startsWith('/search')) {
        navigate({
          to: '.',
          search: { ...search, query: debouncedValue },
          replace: true,
        });
      } else {
        setLastRoute({ pathname, search });
        navigate({ to: '/search', search: { query: debouncedValue } }).then(
          () => window.scrollTo(0, 0)
        );
      }
    }
  }, [debouncedValue]);

  /**
   * This effect is handling behavior when the search input is closed.
   *
   * If we have a lastRoute, we will route back to it. If we don't
   * (in the case of a deeplink) we take the user back to the index route
   */
  useEffect(() => {
    if (searchValue === '' && pathname.startsWith('/search') && !searchOpen) {
      if (lastRoute) {
        navigate({ to: lastRoute.pathname, search: lastRoute.search }).then(
          () => window.scrollTo(0, 0)
        );
      } else {
        navigate({ to: '/', replace: true }).then(() => window.scrollTo(0, 0));
      }
    }
  }, [searchOpen]);

  /**
   * This effect handles behavior for when the route is changed.
   *
   * If after a route change, the new debounced value is not the same
   * as the query value then we will update the searchValue to either the
   * new query or to an empty string (in the case of null). This makes sure
   * that the value in the searchbox is whatever the user last entered regardless
   * of routing to something like a detail page.
   *
   * If the new route is not /search and query is null, then we will close the
   * search if it is open.
   *
   * In the final case, we want the search to always be open in the case the user
   * is on /search
   */
  useEffect(() => {
    if (search.query !== debouncedValue) {
      setSearchValue(search.query ? decodeURIComponent(search.query) : '');

      if (!pathname.startsWith('/search') && !search.query) {
        setIsOpen(false);
      }
    }

    if (pathname.startsWith('/search')) {
      setIsOpen(true);
    }
  }, [pathname, search, setSearchValue]);

  const clear = () => {
    setIsOpen(false);
    setSearchValue('');
  };

  return {
    searchValue,
    searchOpen,
    setIsOpen,
    setSearchValue,
    clear,
  };
};

export default useSearchInput;
