import React, { useRef } from 'react';
import { appleAuth } from '@invertase/react-native-apple-authentication';
import NavigationUtil from '@utils/NavigationUtil';
import { useSetRecoilState } from 'recoil';
import type { AuthParamsApple } from '@apis/AuthAPI';
import { AuthenticateProvider } from '@apis/AuthAPI';
import { Platform, StyleSheet, Text, View } from 'react-native';
import AppleLogo from '@svgs/AppleLogo';
import { delay, sp } from '@utils/index';
import Colors from '@constants/Colors';
import { appFlowState } from '@recoils/appFlow.recoil';
import type { BottomSheetBackdropProps } from '@gorhom/bottom-sheet';
import { BottomSheetModal } from '@gorhom/bottom-sheet';
import BottomSheetBackdrop from '@components/BottomSheetBackdrop';
import type { AgreementCheckBox } from './TermsContent';
import TermsContent from './TermsContent';
import Fonts from '@constants/Fonts';
import Button from '@components/Button';
import useAuth from '@hooks/useAuth';
import HealthService from '@services/HealthService';
import { track } from '@amplitude/analytics-react-native';
import LoggingEvents from '@constants/LoggingEvents';
import { tr } from '@utils/intl';
import UserAPI from '@apis/UserAPI';
import { OneSignal } from 'react-native-onesignal';

const AppleButton = () => {
  const setAppFlow = useSetRecoilState(appFlowState);
  const authParams = useRef<AuthParamsApple>();
  const { loginWithCredential, signup } = useAuth();

  const bottomSheetModalRef = useRef<BottomSheetModal>(null);

  const closeSheet = () => {
    bottomSheetModalRef.current?.dismiss();
  };

  const renderBackdropComponent = (backdropProps: BottomSheetBackdropProps): JSX.Element => {
    return <BottomSheetBackdrop {...backdropProps} onPress={closeSheet} />;
  };

  const handleAppleButtonPress = async (): Promise<void> => {
    try {
      // Apple로 부터 인증 코드를 받아온다.
      const {
        user: appleUser,
        identityToken,
        authorizationCode,
      } = await appleAuth.performRequest({
        requestedOperation: appleAuth.Operation.LOGIN,
        requestedScopes: [appleAuth.Scope.FULL_NAME, appleAuth.Scope.EMAIL],
      });

      const credentialState = await appleAuth.getCredentialStateForUser(appleUser);
      if (credentialState !== appleAuth.State.AUTHORIZED) {
        throw new Error('Failed to authorize with apple');
      }

      authParams.current = {
        provider: AuthenticateProvider.Apple,
        idToken: identityToken ?? '',
        code: authorizationCode ?? '',
      };

      NavigationUtil.openLoadingScreen();
      const auth = await loginWithCredential(authParams.current);
      NavigationUtil.closeLoadingScreen();

      track(LoggingEvents.StartedSignupLogin, {
        'account type': 'apple',
        'signup login status': auth.exist ? 'login' : 'signup',
      });

      if (!auth.exist) {
        // 사용자가 존재하지 않다면 가입해야 하므로 약관동의를 띄어준다
        bottomSheetModalRef.current?.present();
        return;
      }

      // 로그인
      const { user } = auth;
      const isBodyInfoValid =
        typeof user.age === 'number' && typeof user.weight === 'number' && typeof user.gender === 'string';
      const isAllDetermined = await HealthService.hasAllPermissions();

      setAppFlow(
        Platform.select({
          ios: isAllDetermined && isBodyInfoValid ? 'main' : 'onboarding',
          default: isBodyInfoValid ? 'main' : 'onboarding',
        }),
      );
    } catch {
      NavigationUtil.closeLoadingScreen();
      // TODO error 처리
    }
  };

  /**
   * 동의한 약관으로 가입한다
   */
  const handleTermsAgreementPress = async (info: AgreementCheckBox[]): Promise<void> => {
    if (!authParams.current) {
      return;
    }

    track(LoggingEvents.CompletedTerms);

    try {
      NavigationUtil.openLoadingScreen();
      await signup(authParams.current);
      UserAPI.updateServiceTerms({
        termKey: 'SYSTEM_MARKETING',
        isAgreed: info.find(t => t.subDirectory === 'marketing')?.checked ?? false,
      }).catch(() => {});

      bottomSheetModalRef.current?.dismiss({ duration: 0 });

      await delay(1000);

      NavigationUtil.closeLoadingScreen();

      setAppFlow('onboarding');

      OneSignal.Notifications.canRequestPermission().then(canRequest => {
        if (!canRequest) {
          return;
        }

        OneSignal.Notifications.requestPermission(false).catch(() => {});
      });
    } catch (error) {
      NavigationUtil.closeLoadingScreen();
      // TODO error 처리
    }
  };

  if (!appleAuth.isSupported) {
    return null;
  }

  return (
    <>
      <Button style={styles.button} onPress={handleAppleButtonPress}>
        <View style={styles.content}>
          <View style={styles.logo}>
            <AppleLogo color={Colors.BLACK} />
          </View>
          <Text style={styles.text}>{tr('button.login.apple')}</Text>
        </View>
      </Button>

      <BottomSheetModal
        ref={bottomSheetModalRef}
        snapPoints={[sp(505)]}
        handleComponent={null}
        backdropComponent={renderBackdropComponent}
        enableContentPanningGesture={false}
        enableHandlePanningGesture={false}
        backgroundStyle={styles.bottomSheetBackground}>
        <TermsContent onPress={handleTermsAgreementPress} />
      </BottomSheetModal>
    </>
  );
};

const styles = StyleSheet.create({
  button: {
    width: '100%',
    backgroundColor: Colors.WHITE,
    borderRadius: sp(16),
    height: sp(56),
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
    color: Colors.BLACK,
  },

  bottomSheetBackground: {
    borderTopLeftRadius: sp(32),
    borderTopRightRadius: sp(32),
  },
});

export default AppleButton;
