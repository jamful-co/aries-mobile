type AppFlow = 'authentication' | 'onboarding' | 'main';

/**
 * 사용자 정보
 * @link https://www.notion.so/a3f800ae2f01468a8d8b395515937bb2?pvs=4#50dbd5cb8bb045729ede282e1fb33c23
 */
type User = {
  id: number;
  username: string; // 사용자에게 노출되는 것이 아님, uid 개념으로 사용됨
  nickname: string;
  thumbUrl?: string | null;
  email: string | null;
  weight: number | null;
  age: number | null;
  gender: UserGenerType | null;
  agreeTerms: boolean;
  agreeMarketingAt: string | null;
  joinedAt: string;
  deletedAt: string | null;
  lastAppleHealthSyncedAt?: string; // iOS HealthKit 동기화 시간
  lastHealthConnectSyncedAt?: string; // Android Health Conenct 동기화 시간
};

type AuthToken = {
  accessToken: string;
  refreshToken: string;
  accessTokenExpiresAt: number; // timestamp(seconds)
  refreshTokenExpiresAt: number; // timestamp(seconds)
};

type AuthUser = {
  exist: true;
  token: AuthToken;
  user: User;
};

type AuthUserNotFound = {
  exist: false;
};

type UserGenerType = 'm' | 'f' | 'u';

type Coordinate = {
  latitude: number;
  longitude: number;
};

/**
 * @interface {Object} 이미지 정보
 * @prop {string} path - 이미지 경로
 * @prop {number} width - 너비
 * @prop {number} height - 높이
 * @prop {string} fileName - 이미지 원본 경로 (로컬에만 존재함)
 */
interface ImageInfo {
  path: string;
  width: number;
  height: number;
  fileName?: string;
}

interface PageParams {
  page: number;
  size: number;
}

interface PageResponse<T extends any> {
  items: T[];
  hasMore: boolean;
  total?: number;
}

interface KeyPageParams {
  fromKey?: number;
  size: number;
}

interface KeyPageResponse<T extends any> {
  items: T[];
  nextKey?: number;
  total?: number;
}

type OutdoorRaceType = 'marathon' | 'cycling' | 'trailRunning' | 'trackingHiking';
type OutdoorRaceScheduleOrder = 'register' | 'start';

/**
 * @see https://developers.cloudflare.com/images/image-resizing/url-format/
 */
interface ImageResizeOptions {
  blur?: number; // 1 - 250
  fit?: 'scale-down' | 'contain' | 'cover' | 'crop' | 'pad';
  gravity?: 'auto' | 'left' | 'right' | 'top' | 'bottom';
  quality?: number; // 1 - 100 scale, default 85
  width?: number;
  height?: number;
  rotate?: number;
  sharpen?: number; // 0 - 10, default 0
}

declare module '*.svg' {
  const content: any;
  export default content;
}
