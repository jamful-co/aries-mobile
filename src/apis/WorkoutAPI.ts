import type { CourseInfo } from '@apis/CourseAPI';
import request from '@apis/request';
import type { WorkoutSourceType } from '@constants/index';
import type { WorkoutContent } from '@services/WorkoutService';
import { template } from '@utils/index';
import { type AxiosResponse } from 'axios';
import { Platform } from 'react-native';

// API Path
const Path = {
  WORKOUTS: '/workout/v1/workouts',
  WORKOUT: template`/workout/v1/workouts/${'workoutId'}`,
  WORKOUT_IMAGE: '/workout/v1/images',
  WORKOUT_IMAGE_UPLOAD: '/workout/v1/workouts/images/upload-urls',
  WORKOUT_MY_READY_JOBS: '/workout-job/v1/me/jobs/ready',
  WORKOUT_JOBS: '/workout-job/v1/jobs',
  WORKOUT_JOB: template`/workout-job/b1/jobs/${'jobId'}`,
  HOME_FEED: '/feed/v1/feeds',
  WORKOUT_READY_JOBS_BY_WORKOUT: template`/workout-job/v1/workouts/${'workoutId'}/jobs/ready`,
  WORKOUT_RESOURCE: template`/workout/v1/workouts/${'workoutId'}/resources/${'resourceId'}`,
  WORKOUT_APPLE: '/apple-health/v1/workouts',
  WORKOUT_ANDROID: '/health-connect/v1/workouts',
};

/**
 * @see https://www.notion.so/Workout-3bc3a409a0de4f89aaab8f679e5d04b3?pvs=4#4f293427dd6c478fb047af085404674b
 */
export interface WorkoutSharedResource {
  id: number;
  type: 'horizontalVideo' | 'verticalVideo' | 'link';
  thumbUrl?: string;
  hlsUrl?: string;
  dashUrl?: string;
  downloadUrl?: string;
  linkUrl?: string;
}

/**
 * @see https://www.notion.so/Workout-3bc3a409a0de4f89aaab8f679e5d04b3
 */
export interface Workout {
  id: number;
  userId: number;
  content: WorkoutContent;
  status: number;
  title: string;
  description: string;
  uploadImages?: ImageInfo[];
  createdAt: string;
  updatedAt: string;
  deleteddAt: string | null;
  sharedResources?: WorkoutSharedResource[];
  shareLink: boolean;
  shareLinkUrl?: string;
  sourceType?: WorkoutSourceType;
  sourceDevice?: string;
  sourceService?: string;
  course?: CourseInfo;
  courseMatchPct?: number;
}

export interface HomeFeedItem {
  type: string;
  data: Workout;
  writer: User;
}

interface WorkoutImageResponse {
  path: string;
}

interface WorkoutImageUploadParams extends Array<{ fileType: 'jpg' | 'jpeg' | 'png' }> {}

interface ImageUploadUrl {
  uploadUrl: string; // signed url 로 실제 파일 업로드에 사용할 url
  path: string; // 운동 정보 저장 시에 사용할 url
}

interface WorkoutImageUploadResponse extends Array<ImageUploadUrl> {}

/**
 * 생성된 운동 정보를 서버에 저장한다.
 *
 * @see https://www.notion.so/Create-Workout-ca0cd0b4d0ec477f883a78c419710002
 */
const createWorkout = (workout: Omit<WorkoutContent, 'mapImageUrl'>) => {
  return request
    .post<Workout, AxiosResponse<Workout>, { content: Omit<WorkoutContent, 'mapImageUrl'> }>(Path.WORKOUTS, {
      content: workout,
    })
    .then(response => response.data);
};

export interface UpdateWorkoutParams {
  workoutId: number;
  title?: string;
  description?: string;
  images?: ImageInfo[];
  shareLink?: boolean;
}

/**
 * 기존 운동 정보를 수정한다.
 *
 * @see https://www.notion.so/Modify-Workout-dd1380b893c24ae7887600ce7f74f35c
 */
const updateWorkout = ({ workoutId, ...restOptions }: UpdateWorkoutParams) => {
  return request
    .patch<Workout, AxiosResponse<Workout>>(Path.WORKOUT({ workoutId }), restOptions)
    .then(response => response.data);
};

/**
 * 기존 운동을 삭제한다.
 *
 * @see https://www.notion.so/Delete-Workout-c91b1b04e869468a8292f663bba7e9c9
 */
const deleteWorkout = (workoutId: number) => {
  return request.delete<{}>(Path.WORKOUT({ workoutId })).then(response => response.data);
};

/**
 * 운동 기록 목록을 조회한다.
 */
const getWorkouts = (params: PageParams) => {
  return request
    .get<PageResponse<Workout>, AxiosResponse<PageResponse<Workout>>, PageParams>(Path.WORKOUTS, {
      params,
    })
    .then(response => response.data);
};

/**
 * 운동 기록을 조회한다.
 *
 * @see https://www.notion.so/Get-Workouts-d64639ab2fc9476fa70a6224094ecedd
 */
const getWorkout = (workoutId: number) => {
  return request.get<Workout, AxiosResponse<Workout>>(Path.WORKOUT({ workoutId })).then(response => response.data);
};

/**
 * 지도 이미지(base64)를 서버에 업로드하고 image path 를 받는다
 */
const uploadWorkoutMapImage = (uri: string) => {
  return request
    .post<WorkoutImageResponse, AxiosResponse<WorkoutImageResponse>>(Path.WORKOUT_IMAGE, { image: uri })
    .then(response => response.data);
};

/**
 * 이미지를 실제로 업로드 할 path 정보를 생성한다.
 *
 * @see https://www.notion.so/Create-Workout-Image-Upload-URL-28a6c81497ae4c1999e9d51a38e85ed2
 */
const createImageUploadUrls = (params: WorkoutImageUploadParams) => {
  return request
    .post<WorkoutImageUploadResponse, AxiosResponse<WorkoutImageUploadResponse>>(Path.WORKOUT_IMAGE_UPLOAD, {
      objs: params,
    })
    .then(response => response.data);
};

/**
 * 처리중인 workout job이 있는지 체크한다
 *
 */
const getProcessingWorkoutJobs = () => {
  return request
    .get<WorkoutJob[], AxiosResponse<WorkoutJob[]>>(Path.WORKOUT_MY_READY_JOBS)
    .then(response => response.data);
};

/**
 * home feed 목록을 가져온다.
 */
const getHomeFeed = (params: KeyPageParams) => {
  return request
    .get<KeyPageResponse<HomeFeedItem>, AxiosResponse<KeyPageResponse<HomeFeedItem>>, KeyPageParams>(Path.HOME_FEED, {
      params,
    })
    .then(response => response.data);
};

type WorkoutTask =
  | 'build_image'
  | 'build_video_horizontal'
  | 'build_video_vertical'
  | 'update_video_horizontal'
  | 'update_video_vertical';

export interface WorkoutJob {
  id: number;
  workoutId: number;
  task: WorkoutTask;
  status: number;
}

export interface CreateWorkoutJobParams {
  workoutId: number;
  task: WorkoutTask;
}

/**
 * workout job 을 생성한다.
 *
 * @see https://www.notion.so/Create-WorkoutJob-2aee411d648f4118b1a8706b02f2c889
 * @see {CreateWorkoutJobParams}
 * @see {WorkoutJob}
 */
const createWorkoutJob = (params: CreateWorkoutJobParams) => {
  return request
    .post<WorkoutJob, AxiosResponse<WorkoutJob>, CreateWorkoutJobParams>(Path.WORKOUT_JOBS, params)
    .then(response => response.data);
};

/**
 * workout job 의 상태를 조회한다.
 *
 * @see https://www.notion.so/Get-WorkoutJob-Status-1d36855166c2459b9276fd15311863c8
 * @see {WorkoutJob}
 */
const getWorkoutJob = (jobId: number) => {
  return request
    .get<WorkoutJob, AxiosResponse<WorkoutJob>, number>(Path.WORKOUT_JOB({ jobId }))
    .then(response => response.data);
};

/**
 * Workout 별 대기중인 WorkoutJob 목록을 보여준다.
 *
 * @see https://www.notion.so/Get-Ready-WorkoutJob-By-WorkoutId-db463f47f6444aec9bc6540c3909866f
 * @see {WorkoutJob}
 */
const getReadyJobsByWorkoutId = (workoutId: number) => {
  return request
    .get<WorkoutJob[], AxiosResponse<WorkoutJob[]>, number>(Path.WORKOUT_READY_JOBS_BY_WORKOUT({ workoutId }))
    .then(response => response.data);
};

type DeleteWorkoutResourceParams = {
  workoutId: number;
  resourceId: number;
};

/**
 * Workout 에 속한 리소스를 제거한다.
 *
 * @see https://www.notion.so/Delete-workout-resource-6a11371156dc4755b29e5e0f443c091e
 */
const deleteWorkoutResource = ({ workoutId, resourceId }: DeleteWorkoutResourceParams) => {
  return request
    .delete<
      Object,
      AxiosResponse<Object>,
      DeleteWorkoutResourceParams
    >(Path.WORKOUT_RESOURCE({ workoutId, resourceId }))
    .then(resource => resource.data);
};

/**
 * Apple Health 나 Android Health Connect 에서 가져온 운동 정보를 저장한다.
 */
const saveWorkout = (workout: Object) => {
  return request
    .post<{}, AxiosResponse<{}>, Object>(
      Platform.select({
        ios: Path.WORKOUT_APPLE,
        default: Path.WORKOUT_ANDROID,
      }),
      workout,
    )
    .then(response => response.data);
};

export default {
  createWorkout,
  updateWorkout,
  deleteWorkout,
  getWorkouts,
  getWorkout,
  getProcessingWorkoutJobs,
  uploadWorkoutMapImage,
  createImageUploadUrls,
  getHomeFeed,
  createWorkoutJob,
  getWorkoutJob,
  getReadyJobsByWorkoutId,
  deleteWorkoutResource,
  saveWorkout,
};
