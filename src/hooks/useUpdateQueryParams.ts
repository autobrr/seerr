import { useNavigate } from '@tanstack/react-router';
import { useCallback } from 'react';

type Query = Record<string, string | undefined>;

type UseQueryParamReturnedFunction = (
  query: Query,
  routerAction?: 'push' | 'replace'
) => void;

/**
 * Merges the given params into the search params of the current page.
 * Params with an empty value are removed.
 */
export const useQueryParams = (): UseQueryParamReturnedFunction => {
  const navigate = useNavigate();

  return useCallback(
    (query: Query, routerAction: 'push' | 'replace' = 'push') => {
      navigate({
        to: '.',
        search: (current) =>
          Object.fromEntries(
            Object.entries({ ...current, ...query }).filter(
              ([, value]) => !!value
            )
          ),
        replace: routerAction === 'replace',
      });
    },
    [navigate]
  );
};

export const useUpdateQueryParams = (
  filter: Query
): ((key: string, value?: string) => void) => {
  const updateQueryParams = useQueryParams();

  return useCallback(
    (key: string, value?: string) => {
      const query = {
        ...filter,
        [key]: value,
      };
      updateQueryParams(query, 'replace');
    },
    [filter, updateQueryParams]
  );
};

export const useBatchUpdateQueryParams = (
  filter: Query
): ((items: Record<string, string | undefined>) => void) => {
  const updateQueryParams = useQueryParams();

  return useCallback(
    (items: Record<string, string | undefined>) => {
      const query = {
        ...filter,
        ...items,
      };
      updateQueryParams(query, 'replace');
    },
    [filter, updateQueryParams]
  );
};
