import { isEmpty, isInteger } from 'lodash';
import { Dimensions, Linking, Platform } from 'react-native';
import { isTablet } from 'react-native-device-info';
import queryString from 'query-string';
import Share from 'react-native-share';
import type { LocationValue } from 'react-native-health';
import dayjs from 'dayjs';
import type { WorkoutRoute } from '@services/WorkoutService';
import Config from 'react-native-config';
import type { MultiLineString, LineString, Units } from '@turf/turf';
import { lineString, lineOverlap, length } from '@turf/turf';

const { width: windowWidth } = Dimensions.get('window');

const SIZE_RATIO = windowWidth / 375; // Based on iPhone 6

let MIN_SCALE: number | undefined;
let MAX_SCALE: number | undefined;

if (isTablet()) {
  MIN_SCALE = 1;
  MAX_SCALE = 1;
}

/**
 * Scaled Point (convert point to scaled one)
 * @param pt
 * @param minScale
 * @param maxScale
 */
export function sp(pt: number, minScale = MIN_SCALE, maxScale = MAX_SCALE): number {
  return [SIZE_RATIO]
    .map(ratio => (!!minScale && ratio < minScale ? minScale : ratio))
    .map(ratio => (!!maxScale && ratio > maxScale ? maxScale : ratio))
    .map(ratio => Math.round(pt * ratio) || 1)[0]; // should be no less than 1.
}

/**
 * Delay the following execution for the given time
 * @param duration 딜레이 시킬 시간 (ms)
 */
export function delay(duration: number): Promise<void> {
  return new Promise(resolve => {
    setTimeout(resolve, duration);
  });
}

export function formatBytes(bytes: number, decimals = 2): string {
  if (bytes === 0) {
    return '0 Bytes';
  }

  const k = 1024;
  const dm = decimals < 0 ? 0 : decimals;
  const sizes = ['Bytes', 'KB', 'MB', 'GB', 'TB', 'PB', 'EB', 'ZB', 'YB'];

  const i = Math.floor(Math.log(bytes) / Math.log(k));

  return parseFloat((bytes / Math.pow(k, i)).toFixed(dm)) + ' ' + sizes[i];
}

export type TemplateType = (...values: { [key: string]: any }[]) => string;
export function template(strings: TemplateStringsArray, ...keys: Array<string | number>): TemplateType {
  return (...values: { [key: string]: any }[]): string => {
    const result = [strings[0]];
    const dict = values[values.length - 1] || {};

    keys.forEach((key, i) => {
      result.push(isInteger(key) ? values[key as number] : dict[key], strings[i + 1]);
    });

    return result.join('');
  };
}

/**
 * 주로 아무러 처리가 필요가 없는 곳에서 함수 호출이 필요한 곳에서 사용되는 함수
 * noop 은 No Operation 의미
 */
export const noop: () => void = () => {};

export const isSameUrl = (source: string, target: string): boolean => {
  return queryString.parseUrl(source).url === queryString.parseUrl(target).url;
};

type ShareAppName = 'facebook' | 'instagram' | 'kakaotalk' | 'tiktok';

const UrlSchemes: { [key in ShareAppName]: string } = {
  facebook: 'fb://',
  instagram: 'instagram://',
  kakaotalk: 'kakaotalk://',
  tiktok: 'tiktok://',
};

const SharePackages: { [key in ShareAppName]: string } = {
  facebook: 'com.facebook.katana',
  instagram: 'com.instagram.android',
  kakaotalk: 'com.kakao.talk',
  tiktok: 'com.ss.android.ugc.trill',
};

export const isAppInstalled = async (type: ShareAppName) => {
  try {
    if (Platform.OS === 'ios') {
      return Linking.canOpenURL(UrlSchemes[type]);
    }

    const { isInstalled } = await Share.isPackageInstalled(SharePackages[type]);

    return isInstalled;
  } catch {
    return false;
  }
};

export const getInstalledApps = async () => {
  const appNames = ['facebook', 'instagram', 'kakaotalk', 'tiktok'] as const;
  const result: Array<(typeof appNames)[number]> = [];

  for (const name of appNames) {
    try {
      const installed = await isAppInstalled(name);
      if (installed) {
        result.push(name);
      }
    } catch {}
  }

  return result;
};

export const convertLocationToRoute = (location: LocationValue): WorkoutRoute => {
  return {
    alt: location.altitude ?? 0,
    altAcc: location.verticalAccuracy ?? 0,
    lat: location.latitude,
    lng: location.longitude,
    acc: location.horizontalAccuracy ?? 0,
    heading: 0,
    speed: location.speed ?? 0,
    timestamp: dayjs(location.timestamp).valueOf(),
  };
};

export const numberFormatFixed = (value: number, maximumFractionDigits: number = 0) => {
  return Intl.NumberFormat('ko-KR', { maximumFractionDigits }).format(value);
};

const defaultResizeOptions: ImageResizeOptions = {
  fit: 'contain',
};

export const convertImageUrlFormat = (url: string, options: ImageResizeOptions = defaultResizeOptions) => {
  if (isEmpty(url) || !url.includes(Config.CDN_HOST)) {
    return url;
  }

  const { origin, pathname } = new URL(url);
  const stringifiedOptions = Object.entries(options)
    .map(([k, v]) => `${k}=${v}`)
    .join(',');

  return `${origin}/cdn-cgi/image/${stringifiedOptions}${pathname}`;
};

/**
 * @link: https://adventurenerds.com/article/hiking-time-calculator-and-how-to-estimate-hiking-time/
 * Naismith's Rule 적용
 */
export const getEstimateTimeInSeconds = (distanceInMeters: number, minElevation: number, maxElevation: number) => {
  const estimateTimeMinutes = ((maxElevation - minElevation) / 600 + distanceInMeters / 5000) * 60;

  return estimateTimeMinutes * 60;
};

/**
 * Calculates the distance between multiple coordinates.
 *
 * @param coordinates - An array of coordinates in the format [[lng1, lat1], [lng2, lat2], ...]
 * @param options - An object containing options for the calculation
 *   - units: The units to use for the distance calculation (e.g. 'kilometers', 'miles', 'nauticalmiles')
 *
 * @returns The calculated distance in the specified units.
 */
export const getDistance = (
  coordinates: number[][],
  options: {
    units: Units;
  },
) => {
  return length(lineString(coordinates) as GeoJSON.Feature<LineString | MultiLineString>, {
    units: options.units,
  }) as number;
};

/**
 * Picks items evenly from an array.
 * @param items - The array of items.
 * @param numberOfItems - The number of items to pick.
 * @returns An array of items picked evenly from the input array.
 */
export const pickEvenly = <T extends any>(items: T[], numberOfItems: number): T[] => {
  if (numberOfItems <= 0 || numberOfItems > items.length) {
    return [];
  }

  const interval = Math.floor(items.length / (numberOfItems - 2));
  const result = [items[0]];

  for (let i = 1; i < numberOfItems - 1; i++) {
    const index = i * interval;
    result.push(items[index]);
  }

  result.push(items[items.length - 1]);

  return result;
};

/**
 * Calculates the percentage of the tracking path that matches the course path.
 *
 * @param coursePath - The course path to match.
 * @param trackingPath - The tracking path to match.
 * @returns The percentage of the tracking path that matches the course path.
 */
export const getCourseMatchPct = (coursePath: number[][], trackingPath: number[][]) => {
  if (coursePath.length < 2 || trackingPath.length < 2) {
    return 0;
  }

  const courseLine = lineString(coursePath) as GeoJSON.Feature<GeoJSON.LineString>;
  const trackingLine = lineString(trackingPath) as GeoJSON.Feature<GeoJSON.LineString>;

  const coursePathLength = length(courseLine) as number;
  const overlappingLength = (
    lineOverlap(courseLine, trackingLine, {
      tolerance: 0.1,
    }) as GeoJSON.FeatureCollection<GeoJSON.LineString>
  ).features.reduce((acc, f) => acc + length(f), 0);

  return Math.min((overlappingLength / coursePathLength) * 100, 100);
};
