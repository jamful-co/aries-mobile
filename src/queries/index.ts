import AreaAPI from '@apis/AreaAPI';
import CollectionAPI from '@apis/CollectionAPI';
import CourseAPI from '@apis/CourseAPI';
import UserAPI from '@apis/UserAPI';
import WeatherAPI from '@apis/WeatherAPI';
import WorkoutAPI from '@apis/WorkoutAPI';
import type { inferQueryKeyStore } from '@lukemorales/query-key-factory';
import { createQueryKeys, mergeQueryKeys } from '@lukemorales/query-key-factory';

const users = createQueryKeys('users', {
  me: {
    queryKey: null,
    queryFn: () => UserAPI.getUser(),
  },
});

const workouts = createQueryKeys('workouts', {
  detail: (workoutId: number) => ({
    queryKey: [workoutId],
    queryFn: () => WorkoutAPI.getWorkout(workoutId),
  }),
});

const areas = createQueryKeys('areas', {
  detail: (areaId: number) => ({
    queryKey: [areaId],
    queryFn: () => AreaAPI.getAreaInfo(areaId),
    contextQueries: {
      photos: {
        queryKey: null,
        queryFn: () => AreaAPI.getAreaPhotos({ areaId, size: 20 }),
      },

      recommendCollection: {
        queryKey: null,
        queryFn: () => CollectionAPI.getCollection({ type: 'area', targetId: areaId, filter: 'recommend' }),
      },

      allCollection: {
        queryKey: null,
        queryFn: () => CollectionAPI.getCollection({ type: 'area', targetId: areaId, filter: 'all' }),
      },

      currentWeather: {
        queryKey: null,
        queryFn: () => WeatherAPI.getCurrentWeather('area', areaId),
      },

      weeklyWeather: {
        queryKey: null,
        queryFn: () => WeatherAPI.getWeeklyWeather('area', areaId),
      },
    },
  }),
});

const courses = createQueryKeys('courses', {
  detail: (courseId: number) => ({
    queryKey: [courseId],
    queryFn: () => CourseAPI.getCourseInfo(courseId),
    contextQueries: {
      photos: {
        queryKey: null,
        queryFn: () => CourseAPI.getCoursePhotos({ courseId, size: 20 }),
      },

      collection: {
        queryKey: null,
        queryFn: () => CollectionAPI.getCollection({ type: 'course', targetId: courseId }),
      },

      chart: {
        queryKey: null,
        queryFn: () => CourseAPI.getCourseChart(courseId),
      },

      currentWeather: {
        queryKey: null,
        queryFn: () => WeatherAPI.getCurrentWeather('course', courseId),
      },

      weeklyWeather: {
        queryKey: null,
        queryFn: () => WeatherAPI.getWeeklyWeather('course', courseId),
      },

      surfaceCondition: {
        queryKey: null,
        queryFn: () => WeatherAPI.getSurfaceCondition(courseId),
      },

      flyoverCameraPlan: {
        queryKey: null,
        queryFn: () => CourseAPI.getCourseFlyoverCameraPlan(courseId),
      },
    },
  }),
});

const bookmarks = createQueryKeys('bookmarks', {});

export const queries = mergeQueryKeys(users, workouts, areas, courses, bookmarks);

export type QueryKeys = inferQueryKeyStore<typeof queries>;
