import type { AreaInfo } from '@apis/AreaAPI';
import type { CourseInfo } from '@apis/CourseAPI';
import request from '@apis/request';
import { template } from '@utils/index';
import type { AxiosResponse } from 'axios';

const Path = {
  ADD_BOOKMARK: '/bookmark/v1/me/bookmarks',
  REMOVE_BOOKMARK: template`/bookmark/v1/me/bookmarks/targets/${'type'}/${'targetId'}`,
  GET_BOOKMARKS: '/bookmark/v1/me/bookmarks',
};

export type BookmarkType = 'area' | 'course';

export interface UserBookmark<T extends BookmarkType> {
  id: number;
  userId: number;
  type: T;
  targetId: number;
  createdAt: string;
  content: {
    type: T;
    data: T extends 'area' ? AreaInfo : CourseInfo;
  };
}

const addBookmark = (params: { type: BookmarkType; targetId: number }) => {
  return request
    .post<UserBookmark<BookmarkType>, AxiosResponse<UserBookmark<BookmarkType>>>(Path.ADD_BOOKMARK, params)
    .then(response => response.data);
};

const removeBookmark = (params: { type: BookmarkType; targetId: number }) => {
  return request.delete<{}, AxiosResponse<{}>>(Path.REMOVE_BOOKMARK(params)).then(reponse => reponse.data);
};

const getBookmarks = (params: KeyPageParams) => {
  return request
    .get<KeyPageResponse<UserBookmark<BookmarkType>>, AxiosResponse<KeyPageResponse<UserBookmark<BookmarkType>>>>(
      Path.GET_BOOKMARKS,
      {
        params,
      },
    )
    .then(response => response.data);
};

export default {
  addBookmark,
  removeBookmark,
  getBookmarks,
};
