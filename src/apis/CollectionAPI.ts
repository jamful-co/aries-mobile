import type { AreaInfo } from '@apis/AreaAPI';
import type { CourseInfo } from '@apis/CourseAPI';
import request from '@apis/request';
import { template } from '@utils/index';
import type { AxiosResponse } from 'axios';

const Path = {
  COLLECTION_SEARCH: '/collection/v1/collections/search',
  COLLECTION_AREA_RECOMMEND: template`/collection/v1/area/${'areaId'}/collections/area-detail`,
  COLLECTION_AREA_ALL: template`/collection/v1/area/${'areaId'}/collections/area-detail-all`,
  COLLECTION_COURSE_RECOMMEND: template`/collection/v1/courses/${'courseId'}/collections/course-detail`,
};

export interface CollectionInfo {
  name: string;
  items: CollectionItemInfo[];
}

export interface CollectionItemInfo {
  title: string | undefined;
  content:
    | {
        type: 'area';
        data: AreaInfo;
      }
    | {
        type: 'course';
        data: CourseInfo;
      };
}

const getSearchCollection = () => {
  return request
    .get<CollectionInfo, AxiosResponse<CollectionInfo>>(Path.COLLECTION_SEARCH)
    .then(response => response.data);
};

const getAreaRecommendCollection = (areaId: number) => {
  return request
    .get<CollectionInfo, AxiosResponse<CollectionInfo>>(Path.COLLECTION_AREA_RECOMMEND({ areaId }))
    .then(response => response.data);
};

const getAreaAllCollection = (areaId: number) => {
  return request
    .get<CollectionInfo, AxiosResponse<CollectionInfo>>(Path.COLLECTION_AREA_ALL({ areaId }))
    .then(response => response.data);
};

const getCourseRecommendCollection = (courseId: number) => {
  return request
    .get<CollectionInfo, AxiosResponse<CollectionInfo>>(Path.COLLECTION_COURSE_RECOMMEND({ courseId }))
    .then(response => response.data);
};

type GetCollectionParams =
  | {
      type: 'search';
    }
  | {
      type: 'area';
      targetId: number;
      filter: 'all' | 'recommend';
    }
  | {
      type: 'course';
      targetId: number;
    };

const getCollection = (params: GetCollectionParams) => {
  if (params.type === 'search') {
    return getSearchCollection();
  }

  if (params.type === 'area') {
    if (params.filter === 'all') {
      return getAreaAllCollection(params.targetId);
    } else {
      return getAreaRecommendCollection(params.targetId);
    }
  }

  return getCourseRecommendCollection(params.targetId);
};

export default {
  getCollection,
};
