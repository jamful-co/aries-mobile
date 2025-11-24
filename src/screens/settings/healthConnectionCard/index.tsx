import React, { useEffect, useState } from 'react';
import Connected from './Connected';
import Disconnected from './Disconnected';
import useAppState from '@hooks/useAppState';
import { useIsFocused } from '@react-navigation/native';
import HealthService, { HealthStatusCode } from '@services/HealthService';
import { Linking, Platform } from 'react-native';
import { showHealthConnectGuide } from '@routes/Settings';

const HealthConnectionCard = () => {
  const [isInitialized, setIsInitialized] = useState<boolean>(false);
  const [isConnected, setIsConnected] = useState<boolean>(false);

  const appState = useAppState();
  const isFocused = useIsFocused();

  useEffect(() => {
    if (isInitialized) {
      return;
    }

    const initalize = async () => {
      try {
        const isAuthorized = await HealthService.hasAllPermissions();
        setIsConnected(isAuthorized);
      } catch (err) {
        // TODO: 에러 핸들링?
      } finally {
        setIsInitialized(true);
      }
    };

    initalize();
  }, [isInitialized]);

  useEffect(() => {
    if (!isInitialized) {
      return;
    }

    if (!isFocused) {
      return;
    }

    if (appState !== 'active') {
      return;
    }

    HealthService.hasAllPermissions().then(setIsConnected);
  }, [isInitialized, appState, isFocused]);

  const handleConnectPress = async () => {
    const isAvailable = await HealthService.isAvailable();

    const hasNewPermission = (await HealthService.getPermissionStatus()).permissions.write.includes(
      HealthStatusCode.NotDetermined,
    );

    if (hasNewPermission) {
      const { permissions } = await HealthService.requestPermission();
      setIsConnected(permissions.write.every(p => p === HealthStatusCode.SharingAuthorized));
      return;
    }

    if (!isAvailable) {
      Linking.openURL(
        Platform.select({
          ios: 'x-apple-health://',
          default: 'https://play.google.com/store/apps/details?id=com.google.android.apps.healthdata',
        }),
      );
      return;
    }

    showHealthConnectGuide();
  };
  if (!isInitialized) {
    return null;
  }

  return isConnected ? <Connected /> : <Disconnected onConnectPress={handleConnectPress} />;
};

export default HealthConnectionCard;
