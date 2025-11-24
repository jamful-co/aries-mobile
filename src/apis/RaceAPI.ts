import request from '@apis/request';
import type { AxiosResponse } from 'axios';

// API Path
const Path = {
  SCHEDULE: '/race/v1/schedules',
};

/**
 * @interface {Object} 대회 일정 정보
 * @prop {number} id
 * @prop {OutdoorRaceType} type
 * @prop {string} title - 제목
 * @prop {string} posterImageUrl - 포스터 이미지 주소
 * @prop {string} startDate - 대회 시작일
 * @prop {string=} endDate - 대회 종료일
 * @prop {string} registerStartDate - 대회 접수 시작일
 * @prop {string=} registerEndDate - 대회 접수 종료일
 * @prop {string=} siteUrl - 대회 홈페이지
 * @prop {string} place - 대회 장소
 * @prop {string} fee - 참가비
 * @prop {string} course - 코스 정보
 * @prop {boolean} active - 대회 정보 노출 여부
 * @prop {boolean} isRegistering - 대회 접수중인지 여부
 * @prop {boolean} firstCome - 선착순 여부
 * @prop {string} createAt
 * @prop {string | null} updatedAt
 * @prop {string | null} deletedAt
 */
export interface RaceSchedule {
  id: number;
  type: OutdoorRaceType;
  title: string;
  posterImageUrl?: string;
  startDate: string;
  endDate?: string;
  registerStartDate: string;
  registerEndDate?: string;
  siteUrl?: string;
  place: string;
  fee: string;
  course: string;
  active: boolean;
  isRegistering: boolean;
  createAt: string;
  updatedAt: string;
  deleteAt: string | null;
  firstCome: boolean;
}

type GetRaceSchedulesParams = {
  type: string;
  order: 'register' | 'start';
} & PageParams;

/**
 * 대회 일정 목록을 조회한다.
 *
 * @see https://www.notion.so/2e1512bad4d248a692eaa4f8543cacf3#06d81d3d091f4818968cc199ea52094b
 */
const getRaceSchedules = (params: GetRaceSchedulesParams) => {
  return request
    .get<PageResponse<RaceSchedule>, AxiosResponse<PageResponse<RaceSchedule>>, GetRaceSchedulesParams>(Path.SCHEDULE, {
      params,
    })
    .then(response => response.data);
};

export default {
  getRaceSchedules,
};
