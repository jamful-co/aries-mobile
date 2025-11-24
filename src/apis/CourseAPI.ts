import request from '@apis/request';
import { template } from '@utils/index';
import type { AxiosResponse } from 'axios';
import { type Feature, type LineString } from '@turf/helpers';

const Path = {
  COURSE_INFO: template`/course/v1/courses/${'courseId'}`,
  COURSE_PHOTOS: template`/course/v1/courses/${'courseId'}/photos`,
  COURSE_CHART: template`/course/v1/courses/${'courseId'}/chart-data`,
  COURSE_CAMERAPLAN: template`/course/v1/public/courses/${'courseId'}/flyover-cameraplan`,
};

/**
 * https://www.notion.so/Map-15c6ca20559a458188608a3725a53144?pvs=4#4da4c23b1ae84d5cac91449a06fe9740
 */
export interface ControllInfo {
  status: 'normal' | 'partialControlled' | 'controlled';
  start: string;
  end?: string;
  link?: string;
  isRealTime?: boolean;
}

/**
 * https://www.notion.so/Map-15c6ca20559a458188608a3725a53144?pvs=4#401fac412c2042629ac890f57f48ffc5
 */
export type CourseInfo = {
  id: number; // 코스 id
  name: string; // 지역 명칭
  areaId: number; // 코스가 속한 지역 id
  areaName: string; // 속한 지역명
  distanceInMeter: number; // 코스 예상 거리
  durationSeconds: number; // 코스 예상 시간
  difficulty: number; // 난이도 (사용하지 않음)
  difficultyLevel: number; // 난이도 1 : 매우쉬움, 2: 쉬움, 3: 보통, 4: 어려움, 5: 매우어려움
  center: number[] | null; // log, lat 순서
  address: string; // 코스가 속한 행정 구역, 없는 경우는 빈 string이 내려온다.
  detail?: CourseDetail; // 리스트 API 등에서는 내려오지 않는다.
  thumbUrls: string[]; // 어드민에서 관리되는 이미지 url
  imageUrl: string | undefined; // mapbox를 통해 만들어진 이미지 url
  reservationUrl?: string; // 탐방로 예약 가능한 경우 예약 URL
  representMetricName: string; // 정상 고도 또는 거리를 나타내는 대표값
  isBookmarked: boolean; // 북마크 여부
  bookmarkCount: number; // 북마크 수
  controlInfo?: ControllInfo; // 코스 제한 정보
};

export type CourseDetail = {
  id: number;
  path: number[][]; // [lon, lat, elev] 순서
};

const getCourseInfo = (courseId: number) => {
  return request
    .get<CourseInfo, AxiosResponse<CourseInfo>>(Path.COURSE_INFO({ courseId }))
    .then(response => response.data);
};

interface CoursePhotosParams extends KeyPageParams {
  courseId: number;
}

export interface CoursePhoto {
  id: number;
  courseId: number;
  sourceType: 'admin' | 'workout';
  sourceId: number;
  isPublic: boolean;
  imageUrl: string;
}

const getCoursePhotos = ({ courseId, ...params }: CoursePhotosParams) => {
  return request
    .get<
      KeyPageResponse<CoursePhoto>,
      AxiosResponse<KeyPageResponse<CoursePhoto>>,
      KeyPageParams
    >(Path.COURSE_PHOTOS({ courseId }), { params })
    .then(response => response.data);
};

export interface CourseChart {
  courseId: number;
  name: string; // course 이름
  maxElevation: number; // 최대 고도 (meter)
  totalDistance: number; // 총 거리 (meter)
  encodedPaths: string; // lon, lat 을 encodedPolyline한 값
  encodedElevAndSlopes: string; // elev, slope 를 encodedPolyline한 값
  elevationGain: number; // 누적 오르막
  estimatedGainDurationInSeconds: number; // 오르막 예측 시간
  estimatedLossDurationInSeconds: number; // 내리막 예측 시간
}

const getCourseChart = (courseId: number) => {
  return request
    .get<CourseChart, AxiosResponse<CourseChart>>(Path.COURSE_CHART({ courseId }))
    .then(response => response.data);
};

export type CameraPosition = {
  target: {
    lngLat: number[];
    elevation: number;
  };
  camera?: {
    lngLat: number[];
    altitude: number;
    pitch: number;
    bearing: number;
    projectedPosition?: any;
    look?: number[];
    zoomLevel: number;
  };
  progress: number;
  progressLine?: Feature<LineString>;
  pathIndex: number;
};

export type FlyoverCameraPlan = {
  courseId: number;
  path: Feature<LineString>;
  cameraPlan: CameraPosition[];
  adjustedPathIndexMap: number[];
};

const getCourseFlyoverCameraPlan = (courseId: number) => {
  return request
    .get<any, AxiosResponse<FlyoverCameraPlan>>(Path.COURSE_CAMERAPLAN({ courseId }))
    .then(response => response.data);
};

export default {
  getCourseInfo,
  getCoursePhotos,
  getCourseChart,
  getCourseFlyoverCameraPlan,
};
