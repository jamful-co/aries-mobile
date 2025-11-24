import type { AreaInfo } from '@apis/AreaAPI';
import { queries } from '@queries/index';
import { useQueries } from '@tanstack/react-query';
import type { AxiosError } from 'axios';

const useAreaInfo = (areaId: number) => {
  return useQueries({
    queries: [
      queries.areas.detail(areaId),
      queries.areas.detail(areaId)._ctx.photos,
      queries.areas.detail(areaId)._ctx.recommendCollection,
      queries.areas.detail(areaId)._ctx.currentWeather,
      queries.areas.detail(areaId)._ctx.weeklyWeather,
    ],
    combine: results => {
      return {
        areaInfo: results[0].data,
        photosInfo: results[1].data,
        recommendCollectionInfo: results[2].data,
        currentWeatherInfo: results[3].data,
        weeklyWeatherInfo: results[4].data,
        error: results[0].error as AxiosError<AreaInfo>,
        isError: results[0].isError,
        isSuccess: results[0].isSuccess,
        isPending: results.some(r => r.isPending),
      };
    },
  });
};

export default useAreaInfo;
