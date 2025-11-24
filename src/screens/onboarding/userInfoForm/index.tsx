import type { OnboardingStackScreenProps } from '@navigators/types';
import React, { useEffect, useRef, useState } from 'react';
import { Alert, Platform, Text, View } from 'react-native';
import styles from './styles';
import type RouteNames from '@constants/RouteNames';
import UserAPI from '@apis/UserAPI';
import { noop } from '@utils/index';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import StartButton from '@components/StartButton';
import type { BodyInfoFormMethods } from '@components/bodyInfoForm';
import BodyInfoForm from '@components/bodyInfoForm';
import { appFlowState } from '@recoils/appFlow.recoil';
import { useSetRecoilState } from 'recoil';
import type { AxiosError } from 'axios';
import PedometerService from '@services/PedometerService';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { KeyboardAwareScrollView } from 'react-native-keyboard-controller';
import useMeQuery from '@hooks/useMeQuery';
import { queries } from '@queries/index';
import { tr } from '@utils/intl';
import usePopup from '@hooks/usePopup';
import NativeUtil from '@utils/NativeUtil';

const UserInfoFormScreen = ({
  navigation,
  route,
}: OnboardingStackScreenProps<RouteNames.UserInfoForm>): JSX.Element => {
  const queryClient = useQueryClient();
  const bodyInfoFormRef = useRef<BodyInfoFormMethods>(null);
  const [isValid, setIsValid] = useState<boolean>(false);
  const [shouldInputAll, setShouldInputAll] = useState<boolean>(false);
  const setAppFlow = useSetRecoilState(appFlowState);
  const insets = useSafeAreaInsets();
  const user = useMeQuery();
  const popup = usePopup();

  const mutation = useMutation<
    User,
    AxiosError<User>,
    {
      weight: number;
      age: number;
      gender: UserGenerType;
    }
  >({
    mutationKey: ['update-user'],
    mutationFn: params => UserAPI.updateUser(params),
    onSuccess: data => {
      queryClient.setQueryData<User | undefined>(queries.users.me.queryKey, () => data);
      setAppFlow('main');
    },
    onError: error => {
      // TODO error 처리
      Alert.alert('Error', error.message);
    },
  });

  useEffect(() => {
    const unsubscribe = navigation.addListener('transitionEnd', e => {
      if (e.data.closing) {
        return;
      }

      PedometerService.requestPermission().then(noop).catch(noop);
    });

    return unsubscribe;
  }, [navigation]);

  const handleStartPress = async (): Promise<void> => {
    if (!bodyInfoFormRef.current) {
      return;
    }

    // 2. Disable Battery Optimization (Only Android)
    if (Platform.OS === 'android') {
      const isBatteryOptEnabled = await NativeUtil.isBatteryOptEnabled();
      if (isBatteryOptEnabled) {
        await new Promise<void>(resolve => {
          popup.open({
            title: tr('popup.battery.optimization.title'),
            message: tr('popup.battery.optimization.message'),
            alignButtons: 'horizontal',
            buttons: [
              {
                text: tr('popup.button.cancel'),
                onPress: () => {
                  resolve();
                },
              },
              {
                text: tr('popup.button.ok'),
                isActive: true,
                onPress: () => {
                  NativeUtil.requestDisableBatteryOptimization().finally(resolve);
                },
              },
            ],
          });
        });
      }
    }

    mutation.mutate(bodyInfoFormRef.current.getBodyInfo());
  };

  return (
    <KeyboardAwareScrollView
      style={styles.container}
      contentContainerStyle={[styles.contentContainer, { paddingTop: insets.top }]}>
      <View style={styles.guideContainer}>
        <Text style={styles.title}>{tr('onboarding.bodyinfo.title')}</Text>
        <Text style={styles.description} lineBreakStrategyIOS={'hangul-word'}>
          {tr('onboarding.bodyinfo.message')}
        </Text>
      </View>

      <BodyInfoForm
        ref={bodyInfoFormRef}
        isLoading={mutation.isPending}
        gender={route.params?.gender || user?.gender}
        age={route.params?.age || user?.age}
        weight={route.params?.weight || user?.weight}
        onValid={setIsValid}
        onShouldInputAll={setShouldInputAll}
      />

      {/* Footer */}
      <View style={styles.footer}>
        {!isValid ? (
          <>
            <View style={styles.disabledButton}>
              <Text style={styles.disabledButtonText}>{tr('label.start')}</Text>
            </View>
            {shouldInputAll && <Text style={styles.disabledText}>{tr('onboarding.bodyinfo.error')}</Text>}
          </>
        ) : (
          <StartButton onPress={handleStartPress} />
        )}
      </View>
    </KeyboardAwareScrollView>
  );
};

export default UserInfoFormScreen;
