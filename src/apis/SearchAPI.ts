import request from '@apis/request';
import type { AxiosResponse } from 'axios';

const Path = {
  SEARCH_UNIVERSAL: '/map-search/v1/universal/search',
};

export interface SearchItem {
  id: number;
  type: 'area' | 'course';
  name: string;
  address: string;
  areaName?: string; // type 이 course 인 경우에만 존재
}

interface SearchParams extends PageParams {
  q: string;
}

const search = (params: SearchParams) => {
  return request
    .get<PageResponse<SearchItem>, AxiosResponse<PageResponse<SearchItem>>>(Path.SEARCH_UNIVERSAL, { params })
    .then(response => response.data);
};

export default {
  search,
};
