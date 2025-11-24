import UserAPI from '@apis/UserAPI';
import Bugsnag from '@bugsnag/react-native';
import RouteNames from '@constants/RouteNames';
import useAuth from '@hooks/useAuth';
import type { MainStackScreenProps } from '@navigators/types';
import SettingList from '@screens/developer/SettingList';
import SettingListItem from '@screens/developer/SettingListItem';
import { useMutation } from '@tanstack/react-query';
import { sp } from '@utils/index';
import { Alert, NativeModules, Platform, ScrollView, StyleSheet } from 'react-native';
import BackgroundGeolocation from 'react-native-background-geolocation';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useClipboard } from '@react-native-clipboard/clipboard';
import { useToast } from '@components/Toast/ToastContext';
import VoiceGuideService from '@services/VoiceGuideService';
import { useIntl } from 'react-intl';
import dayjs from 'dayjs';
import { PERMISSIONS, check, openSettings, request } from 'react-native-permissions';

function triggerException(): void {
  // @ts-ignore
  bogusFunction();
}

function triggerHandledException(): void {
  try {
    // execute crashy code
    // @ts-ignore
    bogusHandledFunction();
  } catch (error) {
    Bugsnag.notify(error as any);
  }
}

function triggerNativeException(): void {
  NativeModules.CrashyCrashy.generateCrash();
}

function triggerNativeHandledError(): void {
  NativeModules.CrashyCrashy.handledError();
}

const DeveloperScreen = ({ navigation }: MainStackScreenProps<RouteNames.Developer>) => {
  const insets = useSafeAreaInsets();
  const { logout } = useAuth();
  const [_, setLog] = useClipboard();
  const toast = useToast();

  const intl = useIntl();

  const mutation = useMutation({
    mutationKey: ['delete-user'],
    mutationFn: () => {
      return UserAPI.deleteUser();
    },
    onSettled: () => {
      logout();
    },
  });

  const handleDeviceInfoPress = (): void => {
    navigation.navigate(RouteNames.DeviceInfo);
  };

  const handleSVGCollectionPress = (): void => {
    navigation.navigate(RouteNames.SVGCollection);
  };

  const handleFontTestPress = (): void => {
    navigation.navigate(RouteNames.FontTest);
  };

  const handleDeleteUserPress = (): void => {
    Alert.alert('계정 삭제', '계정 정보가 모두 삭제 됩니다. 계속하시겠습니까?', [
      {
        text: 'Yes',
        onPress: () => {
          mutation.mutate();
        },
      },
      {
        text: 'No',
      },
    ]);
  };

  const handleImportWorkoutsPress = async () => {
    navigation.navigate(RouteNames.WorkoutImport);
  };

  const handleLaboratoryPress = () => {
    navigation.navigate(RouteNames.Laboratory);
  };

  const handleGeolocationLogPress = async () => {
    const locationLog = await BackgroundGeolocation.logger.getLog();
    setLog(locationLog);
    toast.show('Geolocation 정보가 복사되었습니다.');
  };

  const handleReadTextPress = async () => {
    const distance = 1000;
    const shouldFormatInKm = distance >= 1000;
    const formattedDistance = intl.formatNumber(shouldFormatInKm ? distance / 1000 : distance, {
      style: 'unit',
      unit: shouldFormatInKm ? 'kilometer' : 'meter',
      unitDisplay: 'long',
      maximumFractionDigits: shouldFormatInKm ? 1 : 0,
    });
    const formattedStepCount = intl.formatNumber(13584, { style: 'decimal' });
    const formatedElapsedTime = dayjs.duration(73, 'second').customFormat({ includeSecond: true });
    const message = `피크가 알려드려요. ${formattedDistance}를 지났습니다. ${formattedStepCount} 걸음을 걸었으며, 총 이동 시간은 ${formatedElapsedTime}입니다.`;

    await VoiceGuideService.speak(message);
  };

  const handleATTPress = async () => {
    try {
      const checkResult = await check(PERMISSIONS.IOS.APP_TRACKING_TRANSPARENCY);
      if (checkResult === 'blocked') {
        openSettings();
        return;
      }

      if (checkResult === 'granted') {
        return;
      }

      await request(PERMISSIONS.IOS.APP_TRACKING_TRANSPARENCY);
    } catch {
      // TODO: ??
    }
  };

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={{
        paddingBottom: insets.bottom + sp(20),
      }}>
      <SettingList style={{ marginTop: sp(30) }} title={'일반'}>
        <SettingListItem title={'디바이스 정보'} onPress={handleDeviceInfoPress} />
        <SettingListItem title={'Font Test'} onPress={handleFontTestPress} />
        <SettingListItem title={'SVG Collection'} onPress={handleSVGCollectionPress} />
        {Platform.OS === 'ios' && <SettingListItem title={'ATT (iOS Only)'} onPress={handleATTPress} />}
        <SettingListItem title={'실험실'} onPress={handleLaboratoryPress} />
      </SettingList>

      <SettingList style={{ marginTop: sp(30) }} title={'Geolocation 테스트'}>
        <SettingListItem title={'로그 클립보드 복사'} onPress={handleGeolocationLogPress} />
      </SettingList>

      <SettingList
        style={{ marginTop: sp(30) }}
        title={'Voice 테스트'}
        description={'TTS 를 이용한 음성 안내 기능을 테스트합니다.'}>
        <SettingListItem title={'임의의 텍스트 읽기'} onPress={handleReadTextPress} />
      </SettingList>

      <SettingList style={{ marginTop: sp(30) }} title={'크래시 테스트'}>
        <SettingListItem title={'Trigger JS Exception'} onPress={triggerException} />
        <SettingListItem title={'Trigger Native Exception'} onPress={triggerNativeException} />
        <SettingListItem title={'Send Handled JS Exception'} onPress={triggerHandledException} />
        <SettingListItem title={'Send Handled Native Exception'} onPress={triggerNativeHandledError} />
      </SettingList>

      <SettingList style={{ marginTop: sp(30) }} title={'계정'}>
        <SettingListItem title={'Delete User'} onPress={handleDeleteUserPress} />
      </SettingList>

      <SettingList style={{ marginTop: sp(30) }} title={'운동'}>
        <SettingListItem title={'Import workouts'} onPress={handleImportWorkoutsPress} />
      </SettingList>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingHorizontal: sp(20),
  },
});

export default DeveloperScreen;
