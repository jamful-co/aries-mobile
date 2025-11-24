import { useCallback, useEffect, useState } from 'react';
import { Platform } from 'react-native';
import { useRecoilValue } from 'recoil';
import { deviceConfigState } from '@recoils/deviceConfig.recoil';
import useAppState from '@hooks/useAppState';
import { OSNotificationPermission, OneSignal } from 'react-native-onesignal';
import { AuthorizationStatus } from '@services/PedometerService';

const useNotificationStatus = () => {
  const [notificationStatus, setNotificationStatus] = useState<AuthorizationStatus>(AuthorizationStatus.notDetermined);
  const deviceConfig = useRecoilValue(deviceConfigState);
  const appState = useAppState();

  const checkStatus = useCallback(async () => {
    if (Platform.OS === 'ios') {
      const permissionResult = await OneSignal.Notifications.permissionNative();
      switch (permissionResult) {
        case OSNotificationPermission.Authorized:
          return AuthorizationStatus.authorized;

        case OSNotificationPermission.NotDetermined:
          return AuthorizationStatus.notDetermined;

        default:
          return AuthorizationStatus.denied;
      }
    } else {
      let permitted = await OneSignal.Notifications.getPermissionAsync();
      return !deviceConfig.isAndroidNotificationPermissionDetermined
        ? AuthorizationStatus.notDetermined
        : permitted
          ? AuthorizationStatus.authorized
          : AuthorizationStatus.denied;
    }
  }, [deviceConfig.isAndroidNotificationPermissionDetermined]);

  useEffect(() => {
    checkStatus().then(setNotificationStatus);
  }, [checkStatus, appState]);

  useEffect(() => {
    OneSignal.Notifications.addEventListener('permissionChange', checkStatus);
    return () => {
      OneSignal.Notifications.removeEventListener('permissionChange', checkStatus);
    };
  }, [checkStatus]);

  return notificationStatus;
};

export default useNotificationStatus;
