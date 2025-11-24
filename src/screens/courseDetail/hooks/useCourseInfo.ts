import type { CourseInfo } from '@apis/CourseAPI';
import { useQueries } from '@tanstack/react-query';
import type { AxiosError } from 'axios';
import { queries } from '@queries/index';

const useCourseInfo = (courseId: number) => {
  return useQueries({
    queries: [
      queries.courses.detail(courseId),
      queries.courses.detail(courseId)._ctx.photos,
      queries.courses.detail(courseId)._ctx.collection,
      queries.courses.detail(courseId)._ctx.chart,
      queries.courses.detail(courseId)._ctx.currentWeather,
      queries.courses.detail(courseId)._ctx.weeklyWeather,
      queries.courses.detail(courseId)._ctx.surfaceCondition,
    ],
    combine: results => {
      return {
        courseInfo: results[0].data,
        photosInfo: results[1].data,
        collectionInfo: results[2].data,
        chartInfo: results[3].data,
        currentWeatherInfo: results[4].data,
        weeklyWeatherInfo: results[5].data,
        surfaceConditionInfo: results[6].data,
        error: results[0].error as AxiosError<CourseInfo>,
        isError: results[0].isError,
        isSuccess: results[0].isSuccess,
        isPending: results.some(r => r.isPending),
      };
    },
  });
};

export default useCourseInfo;
