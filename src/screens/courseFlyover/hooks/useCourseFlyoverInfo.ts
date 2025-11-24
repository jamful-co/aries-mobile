import type { CourseInfo } from '@apis/CourseAPI';
import { useQueries } from '@tanstack/react-query';
import type { AxiosError } from 'axios';
import { queries } from '@queries/index';

const useCourseFlyoverInfo = (courseId: number) => {
  return useQueries({
    queries: [queries.courses.detail(courseId), queries.courses.detail(courseId)._ctx.flyoverCameraPlan],
    combine: results => {
      return {
        courseInfo: results[0].data,
        flyoverInfo: results[1].data,
        error: results[0].error as AxiosError<CourseInfo>,
        isError: results[0].isError,
        isSuccess: results[0].isSuccess,
        isPending: results.some(r => r.isPending),
      };
    },
  });
};

export default useCourseFlyoverInfo;
