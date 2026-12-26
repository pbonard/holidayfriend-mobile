import { useEffect } from 'react';

interface Pages {
  hasNextPage: boolean;
  isFetching: boolean;
  isFetchNextPageError: boolean;
  fetchNextPage: () => unknown;
}

// fewer than this don't fill a screen, so the end of the list is never scrolled to
const FILLS_SCREEN = 4;

// for a list's onEndReached. what's left out of the pages (a tab's other role, hidden posts, answered invites) can
// leave too few to scroll: the next page is then asked for right away
export function useEndReached(pages: Pages, shown: number) {
  const { hasNextPage, isFetching, isFetchNextPageError, fetchNextPage } =
    pages;
  const canFetch = hasNextPage && !isFetching && !isFetchNextPageError;

  useEffect(() => {
    if (canFetch && shown < FILLS_SCREEN) fetchNextPage();
  }, [canFetch, shown, fetchNextPage]);

  return () => {
    if (canFetch) fetchNextPage();
  };
}
