import type { ControllInfo, CourseInfo } from '@apis/CourseAPI';
import request from '@apis/request';
import { template } from '@utils/index';
import type { AxiosResponse } from 'axios';

const Path = {
  AREA_INFO: template`/area/v1/area/${'areaId'}`,
  AREA_PHOTOS: template`/area/v1/area/${'areaId'}/photos`,
};

/**
 * https://www.notion.so/Map-15c6ca20559a458188608a3725a53144?pvs=4#9a653a1d01e6431caf60bf5be701c1c8
 */
export type AreaInfo = {
  id: number;
  type: 'walking' | 'hiking';
  name: string;
  courses: CourseInfo[];
  center: number[] | null; // lon, lat 순서
  address: string; // 코스가 속한 행정 구역, 없는 경우는 빈 string이 내려온다.
  imageUrl: string | undefined; // 지역 대표 이미지 url (mapbox 생성)
  thumbUrls: string[]; // 어드민에서 관리되는 이미지 url
  reservationUrl?: string; // 탐방로 예약 가능한 경우 예약 URL
  representMetricName: string; // 정상 고도 또는 거리를 나타내는 대표값
  representMetricValue: string; // 정상 이름, 또는 대표하는 값
  representTagName: string; // 태그 내용에 표시하는 대표하는 값
  isBookmarked: boolean; // 북마크 여부
  bookmarkCount: number; // 북마크 수
  controlInfo?: ControllInfo;
};

const getAreaInfo = (areaId: number) => {
  return request.get<AreaInfo, AxiosResponse<AreaInfo>>(Path.AREA_INFO({ areaId })).then(response => response.data);
};

interface AreaPhotosParams extends KeyPageParams {
  areaId: number;
}

export interface AreaPhoto {
  id: number;
  areaId: number;
  sourceType: 'admin' | 'workout';
  sourceId: number;
  isPublic: boolean;
  imageUrl: string;
}

const getAreaPhotos = ({ areaId, ...params }: AreaPhotosParams) => {
  return request
    .get<
      KeyPageResponse<AreaPhoto>,
      AxiosResponse<KeyPageResponse<AreaPhoto>>,
      KeyPageParams
    >(Path.AREA_PHOTOS({ areaId }), { params })
    .then(response => response.data);
};

export default {
  getAreaInfo,
  getAreaPhotos,
};
