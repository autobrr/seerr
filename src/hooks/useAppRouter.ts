import {
  useLocation,
  useNavigate,
  useParams,
  useRouter,
} from '@tanstack/react-router';
import { useCallback, useMemo } from 'react';

export type RouterQuery = Record<string, string | string[] | undefined>;

export interface UrlObject {
  pathname?: string | null;
  query?: Record<string, unknown> | string | null;
  hash?: string | null;
}

export type RouterUrl = string | UrlObject;

export interface AppRouter {
  pathname: string;
  asPath: string;
  basePath: string;
  query: RouterQuery;
  push: (
    url: RouterUrl,
    as?: string,
    options?: Record<string, unknown>
  ) => Promise<void>;
  replace: (
    url: RouterUrl,
    as?: string,
    options?: Record<string, unknown>
  ) => Promise<void>;
  back: () => void;
  reload: () => void;
}

function parseSearchString(searchStr: string): RouterQuery {
  const result: RouterQuery = {};
  const params = new URLSearchParams(searchStr);
  for (const [key, value] of params.entries()) {
    const existing = result[key];
    if (existing === undefined) {
      result[key] = value;
    } else if (Array.isArray(existing)) {
      existing.push(value);
    } else {
      result[key] = [existing, value];
    }
  }
  return result;
}

export function parseUrlTarget(
  url: RouterUrl,
  currentPathname: string,
  pathParamKeys?: Set<string>
): { to: string; search?: Record<string, unknown>; hash?: string } {
  if (typeof url === 'string') {
    const hashIdx = url.indexOf('#');
    const hash = hashIdx >= 0 ? url.slice(hashIdx + 1) : undefined;
    const withoutHash = hashIdx >= 0 ? url.slice(0, hashIdx) : url;
    const queryIdx = withoutHash.indexOf('?');
    const to = queryIdx >= 0 ? withoutHash.slice(0, queryIdx) : withoutHash;
    const searchStr = queryIdx >= 0 ? withoutHash.slice(queryIdx + 1) : '';
    const search = searchStr ? parseSearchString(searchStr) : undefined;
    return { to: to || '/', search, hash };
  }

  const pathname = url.pathname || currentPathname || '/';
  const hash = url.hash ? url.hash.replace(/^#/, '') : undefined;

  if (!url.query) {
    return { to: pathname, hash };
  }

  if (typeof url.query === 'string') {
    return { to: pathname, search: parseSearchString(url.query), hash };
  }

  const search: Record<string, unknown> = {};
  for (const [key, value] of Object.entries(url.query)) {
    if (value === undefined || value === null || value === '') {
      continue;
    }
    if (pathname === currentPathname && pathParamKeys?.has(key)) {
      continue;
    }
    search[key] = value;
  }

  return {
    to: pathname,
    search: Object.keys(search).length > 0 ? search : undefined,
    hash,
  };
}

export function useAppRouter(): AppRouter {
  const router = useRouter();
  const location = useLocation();
  const navigate = useNavigate();
  const params = useParams({ strict: false }) as Record<
    string,
    string | undefined
  >;

  const searchQuery = useMemo(
    () => parseSearchString(location.searchStr),
    [location.searchStr]
  );

  const pathParamKeys = useMemo(() => new Set(Object.keys(params)), [params]);

  const query = useMemo<RouterQuery>(() => {
    const merged: RouterQuery = { ...searchQuery };
    for (const [key, value] of Object.entries(params)) {
      if (value !== undefined) {
        merged[key] = value;
      }
    }
    return merged;
  }, [searchQuery, params]);

  const go = useCallback(
    async (url: RouterUrl, as: string | undefined, replace: boolean) => {
      const target = as
        ? parseUrlTarget(as, location.pathname)
        : parseUrlTarget(url, location.pathname, pathParamKeys);

      await navigate({
        to: target.to,
        search: target.search as never,
        hash: target.hash,
        replace,
      });
    },
    [location.pathname, navigate, pathParamKeys]
  );

  const push = useCallback(
    (url: RouterUrl, as?: string) => go(url, as, false),
    [go]
  );

  const replace = useCallback(
    (url: RouterUrl, as?: string) => go(url, as, true),
    [go]
  );

  const back = useCallback(() => {
    router.history.back();
  }, [router]);

  const reload = useCallback(() => {
    window.location.reload();
  }, []);

  const basePath = router.basepath === '/' ? '' : router.basepath;
  const asPath = `${location.pathname}${location.searchStr}${location.hash}`;

  return useMemo(
    () => ({
      pathname: location.pathname,
      asPath,
      basePath,
      query,
      push,
      replace,
      back,
      reload,
    }),
    [location.pathname, asPath, basePath, query, push, replace, back, reload]
  );
}

export { useAppRouter as useRouter };
export default useAppRouter;
