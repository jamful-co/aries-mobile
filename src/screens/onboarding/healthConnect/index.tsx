import Touchable from '@components/Touchable';
import RouteNames from '@constants/RouteNames';
import type { OnboardingStackScreenProps } from '@navigators/types';
import styles from '@screens/onboarding/healthConnect/styles';
import React, { useState } from 'react';
import type { LayoutChangeEvent } from 'react-native';
import { Image, Platform, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { sp } from '@utils/index';
import UserAPI from '@apis/UserAPI';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import LottieView from 'lottie-react-native';
import useMeQuery from '@hooks/useMeQuery';
import HealthService, { DefaultHealthPermissions, HealthStatusCode } from '@services/HealthService';
import { useSetRecoilState } from 'recoil';
import { appFlowState } from '@recoils/appFlow.recoil';
import LoggingEvents from '@constants/LoggingEvents';
import { track } from '@amplitude/analytics-react-native';
import { lowerCase } from 'lodash';
import { queries } from '@queries/index';
import { tr } from '@utils/intl';
import { useToast } from '@components/Toast/ToastContext';

const HealthConnectScreen = ({ navigation }: OnboardingStackScreenProps<RouteNames.HealthConnenct>): JSX.Element => {
  const queryClient = useQueryClient();
  const insets = useSafeAreaInsets();
  const user = useMeQuery();
  const setAppFlow = useSetRecoilState(appFlowState);
  const [imageHeight, setImageHeight] = useState(0);
  const [imageContainerHeight, setImageContainerHeight] = useState(0);

  const mutation = useMutation<
    User,
    unknown,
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
    onError: (_, variables) => {
      // 에러가 나면 일단 현재 정보로 신체 정보 입력화면으로 넘어가도록 합니다.
      navigation.navigate(RouteNames.UserInfoForm, variables);
    },
  });

  const handleImageContainerLayout = ({ nativeEvent }: LayoutChangeEvent) => {
    setImageContainerHeight(nativeEvent.layout.height);
  };

  const handleImageLayout = ({ nativeEvent }: LayoutChangeEvent) => {
    setImageHeight(nativeEvent.layout.height);
  };

  const toast = useToast();

  const handleContinuePress = async () => {
    try {
      const { permissions } = await HealthService.requestPermission();

      track(LoggingEvents.AllowedHealthInfo, {
        'allowed health info': DefaultHealthPermissions.write.reduce((acc, permission, index) => {
          if (permissions.write[index] === HealthStatusCode.SharingAuthorized) {
            acc.push(lowerCase(permission));
          }
          return acc;
        }, [] as string[]),
      });

      const [gender, weight, age] = await Promise.all([
        HealthService.getBiologicalSex(),
        HealthService.getLatestWeight(),
        HealthService.getDateOfBirth(),
      ]);

      const userGender = user?.gender || gender || 'u';
      const userWeight = user?.weight || weight;
      const userAge = user?.age || age;

      const isConnected = await HealthService.hasAllPermissions();
      if (isConnected) {
        toast.show(
          tr(
            Platform.select({
              ios: 'toast.apple.health.connected',
              default: 'toast.android.health.connected',
            }),
          ),
        );
      }

      // 신체 정보 중 하나라도 가져오지 못하면 해당 페이지로 이동한다.
      if (!userWeight || !userAge) {
        navigation.navigate(RouteNames.UserInfoForm, {
          gender: userGender,
          weight: userWeight,
          age: userAge,
        });
        return;
      }

      mutation.mutate({ gender: userGender, weight: userWeight, age: userAge });
    } catch (err) {
      // TODO: 에러처리 어떻게 해야할지 확인 필요.
    }
  };

  return (
    <View style={[styles.container, { paddingTop: insets.top + sp(77) }]}>
      <Text style={styles.title}>
        {Platform.select({
          ios: tr('onboarding.connect.title.ios'),
          default: tr('onboarding.connect.title.aos'),
        })}
      </Text>
      <Text style={styles.desc} lineBreakStrategyIOS={'hangul-word'}>
        {Platform.select({
          ios: tr('onboarding.connect.message.ios'),
          default: tr('onboarding.connect.message.aos'),
        })}
      </Text>

      <View
        style={[styles.center, { justifyContent: imageHeight > imageContainerHeight ? 'flex-start' : 'flex-end' }]}
        onLayout={handleImageContainerLayout}>
        <Image
          onLayout={handleImageLayout}
          style={styles.image}
          source={Platform.select({
            ios: require('@images/apple_health.png'),
            android: require('@images/health_connect.png'),
          })}
        />

        <LottieView
          style={imageHeight > imageContainerHeight ? styles.focusAnimationTop : styles.focusAnimationBottom}
          source={require('@animations/focus.json')}
          autoPlay={true}
          loop={true}
        />
      </View>

      {/* 하단 영역 */}
      <View style={[styles.footer, { paddingBottom: insets.bottom }]}>
        <Touchable style={styles.continueButton} onPress={handleContinuePress}>
          <Text style={styles.continueButtonText}>{tr('label.continue')}</Text>
        </Touchable>
        <Text style={styles.desc2} />
      </View>
    </View>
  );
};

export default HealthConnectScreen;
