import type { UndefinedInitialDataOptions } from '@tanstack/react-query';
import { useQuery, keepPreviousData } from '@tanstack/react-query';
import { queries } from '@queries/index';
import type { QueryKeys } from '@queries/index';
import type { Workout } from '@apis/WorkoutAPI';
import type { AxiosError } from 'axios';

type QueryKey = QueryKeys['workouts']['detail']['queryKey'];
type QueryOptions = UndefinedInitialDataOptions<Workout, AxiosError<Workout, any>, Workout, QueryKey>;

const useWorkout = (workoutId: number, queryOptions?: Omit<QueryOptions, 'queryKey' | 'queryFn'>) => {
  return useQuery<Workout, AxiosError<Workout>, Workout, QueryKey>({
    ...queryOptions,
    ...queries.workouts.detail(workoutId),
    placeholderData: keepPreviousData,
  });
};

export default useWorkout;
