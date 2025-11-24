import type { BookmarkType, UserBookmark } from '@apis/BookmarkAPI';
import BookmarkAPI from '@apis/BookmarkAPI';
import type { CollectionInfo } from '@apis/CollectionAPI';
import type { CourseInfo } from '@apis/CourseAPI';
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
  areaId: number;
  parentId?: number;
  isBookmarked: boolean;
};

type UseCourseUpdateBookmark = {
  onSuccess: (variables: MutationVariable) => void | undefined;
};

const useUpdateCourseBookmark = (params?: UseCourseUpdateBookmark) => {
  const queryClient = useQueryClient();
  const toast = useToast();

  return useMutation<{}, AxiosError<{}>, MutationVariable>({
    mutationFn: ({ targetId, isBookmarked }) => {
      return isBookmarked
        ? BookmarkAPI.addBookmark({ type: 'course', targetId })
        : BookmarkAPI.removeBookmark({ type: 'course', targetId });
    },
    onSuccess: (_, variables) => {
      const { targetId, areaId, parentId, isBookmarked } = variables;

      const currentRoute = NavigationUtil.getRef()?.getCurrentRoute();
      if (currentRoute?.name === RouteNames.Bookmark && !isBookmarked) {
        toast.show(tr('toast.delete.bookmark'), sp(88));
      }

      // 데이터를 업데이트 해야 할 곳들
      // 1. 지역 상세 정보
      // 2. 해당 코스가 속한 지역의 추천 콜렉션
      // 3. 해당 코스가 속한 지역의 전체 콜렉션
      // 4. 해당 코스를 추천코스로 가지고 있는
      // 4. 코스 탭의 추천 콜렉션
      // 5. 계획 탭의 찜한 목록

      // 1. 지역 상세 정보
      queryClient.setQueryData<CourseInfo>(queries.courses.detail(targetId).queryKey, prev =>
        produce(prev, draft => {
          if (draft) {
            draft.isBookmarked = isBookmarked;
            draft.bookmarkCount = Math.max(draft.bookmarkCount + (isBookmarked ? 1 : -1), 0);
          }
        }),
      );

      // 해당 코스가 속한 지역이나 코스의 콜렉션
      const queryKeys = [
        queries.areas.detail(areaId)._ctx.recommendCollection.queryKey,
        queries.areas.detail(areaId)._ctx.allCollection.queryKey,
        queries.courses.detail(parentId!)._ctx.collection.queryKey,
      ];
      queryKeys.forEach(queryKey => {
        queryClient.setQueryData<CollectionInfo>(queryKey, prev =>
          produce(prev, draft => {
            draft?.items.some(item => {
              if (item.content.data.id === targetId) {
                item.content.data.isBookmarked = isBookmarked;
                item.content.data.bookmarkCount = Math.max(
                  item.content.data.bookmarkCount + (isBookmarked ? 1 : -1),
                  0,
                );
                return true;
              }
            });
          }),
        );
      });

      // 코스 탭의 인기 활동 추천 콜렉션
      queryClient.setQueryData<CollectionInfo>(['collection', 'search'], prev =>
        produce(prev, draft => {
          draft?.items.some(item => {
            if (item.content.type === 'course' && item.content.data.id === targetId) {
              item.content.data.isBookmarked = isBookmarked;
              item.content.data.bookmarkCount = Math.max(item.content.data.bookmarkCount + (isBookmarked ? 1 : -1), 0);
              return true;
            }
          });
        }),
      );

      // 계획 탭에서 찜한 목록
      queryClient.setQueryData<InfiniteData<KeyPageResponse<UserBookmark<BookmarkType>>> | undefined>(
        queries.bookmarks._def,
        prev =>
          produce(prev, draft => {
            draft?.pages.some(page =>
              page.items.some(item => {
                if (item.content.type === 'course' && item.content.data.id === targetId) {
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

export default useUpdateCourseBookmark;
