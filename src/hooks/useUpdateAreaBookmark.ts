import type { AreaInfo } from '@apis/AreaAPI';
import type { BookmarkType, UserBookmark } from '@apis/BookmarkAPI';
import BookmarkAPI from '@apis/BookmarkAPI';
import type { CollectionInfo } from '@apis/CollectionAPI';
import { useToast } from '@components/Toast/ToastContext';
import RouteNames from '@constants/RouteNames';
import { queries } from '@queries/index';
import type { InfiniteData } from '@tanstack/react-query';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import NavigationUtil from '@utils/NavigationUtil';
import { sp } from '@utils/index';
import { tr } from '@utils/intl';
import type { AxiosError } from 'axios';
import { produce } from 'immer';

type MutationVariable = {
  targetId: number;
  isBookmarked: boolean;
};

type UseAreaUpdateBookmark = {
  onSuccess: (variables: MutationVariable) => void | undefined;
};

const useUpdateAreaBookmark = (params?: UseAreaUpdateBookmark) => {
  const queryClient = useQueryClient();
  const toast = useToast();

  return useMutation<{}, AxiosError<{}>, MutationVariable>({
    mutationFn: ({ targetId, isBookmarked }) => {
      return isBookmarked
        ? BookmarkAPI.addBookmark({ type: 'area', targetId })
        : BookmarkAPI.removeBookmark({ type: 'area', targetId });
    },
    onSuccess: (_, variables) => {
      const { targetId, isBookmarked } = variables;

      const currentRoute = NavigationUtil.getRef()?.getCurrentRoute();
      if (currentRoute?.name === RouteNames.Bookmark && !isBookmarked) {
        toast.show(tr('toast.delete.bookmark'), sp(88));
      }

      // 코스 상세정보
      queryClient.setQueryData<AreaInfo>(queries.areas.detail(targetId).queryKey, prev =>
        produce(prev, draft => {
          if (draft) {
            draft.isBookmarked = isBookmarked;
            draft.bookmarkCount = Math.max(draft.bookmarkCount + (isBookmarked ? 1 : -1), 0);
          }
        }),
      );

      // 코스탭의 인기 활동
      queryClient.setQueryData<CollectionInfo>(['collection', 'search'], prev =>
        produce(prev, draft => {
          draft?.items.some(item => {
            if (item.content.type === 'area' && item.content.data.id === targetId) {
              item.content.data.isBookmarked = isBookmarked;
              item.content.data.bookmarkCount = Math.max(item.content.data.bookmarkCount + (isBookmarked ? 1 : -1), 0);

              return true;
            }
          });
        }),
      );

      // 계획탭의 찜한 지역
      queryClient.setQueryData<InfiniteData<KeyPageResponse<UserBookmark<BookmarkType>>> | undefined>(
        queries.bookmarks._def,
        prev =>
          produce(prev, draft => {
            draft?.pages.some(page =>
              page.items.some(item => {
                if (item.content.type === 'area' && item.content.data.id === targetId) {
                  item.content.data.isBookmarked = isBookmarked;
                  item.content.data.bookmarkCount = Math.max(
                    item.content.data.bookmarkCount + (isBookmarked ? 1 : -1),
                    0,
                  );
                  return true;
                }
              }),
            );
          }),
      );

      params?.onSuccess(variables);
    },
  });
};

export default useUpdateAreaBookmark;
