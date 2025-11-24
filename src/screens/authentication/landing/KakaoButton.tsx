import React from 'react';
import { View, Text, StyleSheet, Platform } from 'react-native';
import { login as loginWithKakao, serviceTerms } from '@react-native-seoul/kakao-login';
import type { AuthParamsKakao } from '@apis/AuthAPI';
import { AuthenticateProvider } from '@apis/AuthAPI';
import { pick } from 'lodash';
import { useSetRecoilState } from 'recoil';
import NavigationUtil from '@utils/NavigationUtil';
import KakaoLogo from '@svgs/KakaoLogo';
import { sp } from '@utils/index';
import Colors from '@constants/Colors';
import { appFlowState } from '@recoils/appFlow.recoil';
import Fonts from '@constants/Fonts';
import Button from '@components/Button';
import useAuth from '@hooks/useAuth';
import { track } from '@amplitude/analytics-react-native';
import LoggingEvents from '@constants/LoggingEvents';
import HealthService from '@services/HealthService';
import { tr } from '@utils/intl';
import UserAPI from '@apis/UserAPI';
import { OneSignal } from 'react-native-onesignal';
import { deviceConfigState } from '@recoils/deviceConfig.recoil';
import { produce } from 'immer';

const KakaoButton = () => {
  const { loginWithCredential, signup } = useAuth();
  const setAppFlow = useSetRecoilState(appFlowState);
  const setDeviceConfig = useSetRecoilState(deviceConfigState);

  const handleLoginPress = async (): Promise<void> => {
    try {
      // 1. 카카오로 부터 인증 코드를 받온다.
      const kakaoToken = await loginWithKakao();
      const authParams: AuthParamsKakao = {
        provider: AuthenticateProvider.Kakao,
        ...pick(kakaoToken, ['idToken', 'accessToken', 'refreshToken']),
      };

      NavigationUtil.openLoadingScreen();

      let authUser = await loginWithCredential(authParams);

      track(LoggingEvents.StartedSignupLogin, {
        'account type': 'kakao',
        'signup login status': authUser.exist ? 'login' : 'signup',
      });

      if (!authUser.exist) {
        authUser = await signup(authParams);
        const isAgreed =
          (await serviceTerms())?.serviceTerms?.some(t => t.tag.includes('marketing') && t.agreed) ?? false;
        UserAPI.updateServiceTerms({ termKey: 'SYSTEM_MARKETING', isAgreed }).catch(() => {});
        NavigationUtil.closeLoadingScreen();
        setAppFlow('onboarding');

        OneSignal.Notifications.canRequestPermission().then(canRequest => {
          if (!canRequest) {
            return;
          }

          OneSignal.Notifications.requestPermission(false).finally(() => {
            if (Platform.OS === 'android') {
              setDeviceConfig(
                produce(draft => {
                  draft.isAndroidNotificationPermissionDetermined = true;
                }),
              );
            }
          });
        });

        return;
      }

      NavigationUtil.closeLoadingScreen();

      // 로그인
      const { user } = authUser;

      const isBodyInfoValid =
        typeof user.age === 'number' && typeof user.weight === 'number' && typeof user.gender === 'string';
      const isAllDetermined = await HealthService.hasAllPermissions();

      setAppFlow(
        Platform.select({
          ios: isAllDetermined && isBodyInfoValid ? 'main' : 'onboarding',
          default: isBodyInfoValid ? 'main' : 'onboarding',
        }),
      );
    } catch (error) {
      NavigationUtil.closeLoadingScreen();
      // TODO: 에러 처리
    }
  };

  return (
    <Button style={styles.button} onPress={handleLoginPress}>
      <View style={styles.content}>
        <View style={styles.logo}>
          <KakaoLogo />
        </View>
        <Text style={styles.text}>{tr('button.login.kakao')}</Text>
      </View>
    </Button>
  );
};

const styles = StyleSheet.create({
  button: {
    width: '100%',
    backgroundColor: '#F7EB4E',
    borderRadius: sp(16),
    height: sp(56),
    marginBottom: sp(17),
  },

  content: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
  },

  logo: {
    position: 'absolute',
    top: 0,
    left: sp(12),
    width: sp(20),
    height: sp(20),
  },

  text: {
    ...Fonts.b1B,
    textAlign: 'center',
    color: Colors.GREY_900,
  },
});

export default KakaoButton;
