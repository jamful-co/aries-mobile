import { useQueryClient, type InfiniteData, type QueryKey } from '@tanstack/react-query';
import { type HomeFeedItem } from '@apis/WorkoutAPI';
import { useCallback } from 'react';

interface QueryRefresh {
  /**
   * removes all pages but first page and refetches first page
   * @param queryKey queryKey to refresh
   */
  refreshInfiniteQuery: (queryKey: QueryKey) => Promise<void>;

  /**
   * remove item from infinite query data page
   * @param queryKey queryKey
   * @param itemFilter function to filter page items
   */
  removeItemFromInfiniteQuery: <T>(queryKey: QueryKey, itemFilter: (item: T) => boolean) => void;

  /**
   * removes workout item from cached queries
   */
  removeWorkoutItemFromInfiniteQueries: (workoutId: number) => void;
}

const useQueryRefresh = (): QueryRefresh => {
  const queryClient = useQueryClient();

  const refreshInfiniteQuery = useCallback(
    async (queryKey: QueryKey) => {
      const queryState = queryClient.getQueryState(queryKey);
      if (!queryState) {
        return;
      }

      queryClient.setQueryData(queryKey, (curData: InfiniteData<any>) => ({
        pages: curData?.pages.slice(0, 1) ?? [],
        pageParams: curData?.pageParams.slice(0, 1) ?? [],
      }));

      return queryClient.refetchQueries({ queryKey });
    },
    [queryClient],
  );

  const removeItemFromInfiniteQuery = <T>(queryKey: QueryKey, itemFilter: (item: T) => boolean) => {
    const queryData = queryClient.getQueryData<InfiniteData<KeyPageResponse<T>> | undefined>(queryKey);
    if (!queryData) {
      return;
    }

    const newPages = queryData.pages.map(page => ({
      items: page.items.filter(itemFilter),
      nextKey: page.nextKey,
    }));
    queryClient.setQueryData(queryKey, () => ({
      pages: newPages,
      pageParams: queryData.pageParams,
    }));
  };

  // TODO: 특정 데이터를 제거하기 위한 것들을 묶어서 분리
  const removeWorkoutItemFromInfiniteQueries = (workoutId: number) => {
    // 지금은 home-feed만 처리. 나중에 필요한 것들 추가.
    removeItemFromInfiniteQuery<HomeFeedItem>(['home-feed'], (item: HomeFeedItem) => {
      return item.data.id !== workoutId;
    });
  };

  return {
    refreshInfiniteQuery,
    removeItemFromInfiniteQuery,
    removeWorkoutItemFromInfiniteQueries,
  };
};

export default useQueryRefresh;
