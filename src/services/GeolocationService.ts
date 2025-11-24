import type {
  AuthorizationStatus,
  Location,
  LocationError,
  CurrentPositionRequest,
  WatchPositionRequest,
} from 'react-native-background-geolocation';
import BackgroundGeolocation from 'react-native-background-geolocation';

export type GeolocationOptions = {
  timeout?: number;
  maximumAge?: number;
  enableHighAccuracy?: boolean;
  distanceFilter?: number;
  useSignificantChanges?: boolean;
  interval?: number; // 위치 정보를 받는 주기 (android)
  fastestInterval?: number; // 가장 빠르게 위치 정보를 업데이트 하는 주기 (android)
};

export type GeolocationResponse = {
  coords: {
    latitude: number;
    longitude: number;
    altitude: number | null;
    accuracy: number;
    altitudeAccuracy: number | null;
    heading: number | null;
    speed: number | null;
  };
  timestamp: number; // miliseconds
};

export type GeolocationError = {
  code: number;
  message: string;
  PERMISSION_DENIED: number;
  POSITION_UNAVAILABLE: number;
  TIMEOUT: number;
};

class GeolocationService {
  /*
   * Requests Location permissions.
   */
  requestAuthorization = () => {
    return new Promise<AuthorizationStatus>(resolve => {
      BackgroundGeolocation.requestPermission(resolve, resolve);
    });
  };

  /**
   * Checks current authorization status
   */
  checkAuthorization = () => {
    return new Promise<AuthorizationStatus>((resolve, reject) => {
      BackgroundGeolocation.getProviderState(
        ({ status }) => {
          resolve(status);
        },
        (error: any) => {
          reject(error);
        },
      );
    });
  };

  /*
   * Invokes the success callback once with the latest location info.
   */
  getCurrentPosition = (options: CurrentPositionRequest = {}): Promise<Location> => {
    return new Promise((resolve, reject) => {
      BackgroundGeolocation.getCurrentPosition(
        options,
        (position: Location) => {
          resolve(position);
        },
        (error: LocationError) => {
          reject(error);
        },
      );
    });
  };

  /*
   * Invokes the success callback whenever the location changes.
   */
  watchPosition = (
    success: (position: Location) => void,
    failure: (error: LocationError) => void,
    options?: WatchPositionRequest,
  ) => {
    BackgroundGeolocation.watchPosition(success, failure, options);
  };

  /*
   * Unsubscribes the watcher
   */
  stopWatchPosition = (): void => {
    BackgroundGeolocation.stopWatchPosition();
  };
}

export default new GeolocationService();
