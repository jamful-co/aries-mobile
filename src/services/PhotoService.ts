import type { NativeModule } from 'react-native';
import { NativeEventEmitter, NativeModules, Platform } from 'react-native';
import { PERMISSIONS, RESULTS, check, checkMultiple, request, requestMultiple } from 'react-native-permissions';

const PhotoModule = NativeModules.PhotoModule;
const eventEmitter = new NativeEventEmitter(PhotoModule);

type Photo = {
  filePath: string;
  fileName: string;
  fileSize: number;
  height: number;
  width: number;
};

interface PhotoModule extends NativeModule {
  openLimitedLibraryPicker: () => void;
  registerObserver: () => void;
}

declare module 'react-native' {
  interface NativeModulesStatic {
    PhotoModule: PhotoModule;
  }
}

class PhotoManager {
  openLimitedLibraryPicker = () => {
    PhotoModule.openLimitedLibraryPicker();
  };

  onSelectedImagesUpdated = (callback: (data: { images: Photo[] }) => void) => {
    return eventEmitter.addListener('UpdateSelectedImages', callback);
  };

  registerObserver = () => {
    PhotoModule.registerObserver();
  };

  requestPermission = async () => {
    if (Platform.OS === 'ios') {
      return request(PERMISSIONS.IOS.PHOTO_LIBRARY);
    }

    // Android
    // see - https://developer.android.com/about/versions/14/changes/partial-photo-video-access?hl=ko
    const apiVersion = Platform.Version as number;
    if (apiVersion >= 34 /* UPSIDE_DOWN_CAKE */) {
      const result = await requestMultiple([
        PERMISSIONS.ANDROID.ACCESS_MEDIA_LOCATION,
        PERMISSIONS.ANDROID.READ_MEDIA_IMAGES,
        PERMISSIONS.ANDROID.READ_MEDIA_VISUAL_USER_SELECTED,
      ]);

      if (result[PERMISSIONS.ANDROID.READ_MEDIA_IMAGES] === 'granted') {
        return RESULTS.GRANTED;
      } else if (result[PERMISSIONS.ANDROID.READ_MEDIA_VISUAL_USER_SELECTED] === 'granted') {
        return RESULTS.LIMITED;
      } else {
        return RESULTS.BLOCKED;
      }
    } else if (apiVersion >= 33 /* TIRAMISU */) {
      const result = await requestMultiple([
        PERMISSIONS.ANDROID.ACCESS_MEDIA_LOCATION,
        PERMISSIONS.ANDROID.READ_MEDIA_IMAGES,
      ]);

      return result[PERMISSIONS.ANDROID.READ_MEDIA_IMAGES];
    } else {
      const result = await requestMultiple([
        PERMISSIONS.ANDROID.ACCESS_MEDIA_LOCATION,
        PERMISSIONS.ANDROID.READ_EXTERNAL_STORAGE,
      ]);

      return result[PERMISSIONS.ANDROID.READ_EXTERNAL_STORAGE];
    }
  };

  checkPermission = async () => {
    if (Platform.OS === 'ios') {
      return check(PERMISSIONS.IOS.PHOTO_LIBRARY);
    }

    // Android
    const apiVersion = Platform.Version as number;
    if (apiVersion >= 34 /* UPSIDE_DOWN_CAKE */) {
      const result = await checkMultiple([
        PERMISSIONS.ANDROID.ACCESS_MEDIA_LOCATION,
        PERMISSIONS.ANDROID.READ_MEDIA_IMAGES,
        PERMISSIONS.ANDROID.READ_MEDIA_VISUAL_USER_SELECTED,
      ]);

      // 이전에 LIMITED 권한인 경우 앱을 재실행하면 ACCESS_MEDIA_LOCATION 권한이 다시 denied 로 변경된다.
      // 그래서 다시 권한을 요청하여 해당 권한을 받아야 하므로 여기에서 DENIED 를 반환하도록 한다.
      if (result[PERMISSIONS.ANDROID.ACCESS_MEDIA_LOCATION] === 'denied') {
        return RESULTS.DENIED;
      }

      if (result[PERMISSIONS.ANDROID.READ_MEDIA_IMAGES] === 'granted') {
        return RESULTS.GRANTED;
      } else if (result[PERMISSIONS.ANDROID.READ_MEDIA_VISUAL_USER_SELECTED] === 'granted') {
        return RESULTS.LIMITED;
      } else {
        return RESULTS.DENIED;
      }
    } else if (apiVersion >= 33 /* TIRAMISU */) {
      const result = await checkMultiple([
        PERMISSIONS.ANDROID.ACCESS_MEDIA_LOCATION,
        PERMISSIONS.ANDROID.READ_MEDIA_IMAGES,
      ]);

      return result[PERMISSIONS.ANDROID.READ_MEDIA_IMAGES];
    } else {
      const result = await checkMultiple([
        PERMISSIONS.ANDROID.ACCESS_MEDIA_LOCATION,
        PERMISSIONS.ANDROID.READ_EXTERNAL_STORAGE,
      ]);

      return result[PERMISSIONS.ANDROID.READ_EXTERNAL_STORAGE];
    }
  };
}

export default new PhotoManager();
