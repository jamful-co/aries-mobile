import Touchable from '@components/Touchable';
import Colors from '@constants/Colors';
import styles from '@screens/notification/styles';
import type { StyleProp, SwitchProps, ViewStyle } from 'react-native';
import { Linking, Platform, Switch, Text, View } from 'react-native';
import { useEffect, useState } from 'react';
import Loading from '@components/Loading';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import type { PushSetting } from '@apis/NotificationAPI';
import NotificationAPI from '@apis/NotificationAPI';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import type { AxiosError } from 'axios';
import { deviceConfigState } from '@recoils/deviceConfig.recoil';
import { useRecoilState } from 'recoil';
import { produce } from 'immer';
import { tr } from '@utils/intl';
import { AuthorizationStatus } from '@services/PedometerService';
import useNotificationStatus from '@hooks/useNotificationStatus';
import { OneSignal } from 'react-native-onesignal';
import type { ServiceTerms, UpdateServiceTermsParams } from '@apis/UserAPI';
import UserAPI from '@apis/UserAPI';
import dayjs from 'dayjs';
import { showWebView } from '@routes/Settings';
import Config from 'react-native-config';
import usePopup from '@hooks/usePopup';

const NotificationScreen = () => {
  const queryClient = useQueryClient();
  const insets = useSafeAreaInsets();
  const [_, setDeviceConfig] = useRecoilState(deviceConfigState);
  const [initialized, setInitialized] = useState(false);
  const [pushSetting, setPushSetting] = useState<PushSetting>({
    allowSystemPush: true,
    allowMarathonPush: false,
    allowTrailRunningPush: false,
    allowTrackingHikingPush: false,
    allowCyclingPush: false,
  });

  const popup = usePopup();
  const authStatus = useNotificationStatus();

  const mutation = useMutation<PushSetting, AxiosError<PushSetting>, Partial<PushSetting>>({
    mutationKey: ['update-notificaiton-settings'],
    mutationFn: setting => NotificationAPI.updateNotificationSettings(setting),
  });

  const { data, refetch } = useQuery({
    queryKey: ['service-terms'],
    queryFn: UserAPI.getServiceTerms,
    select: res => res.find(t => t.termKey === 'SYSTEM_MARKETING'),
  });

  const marketingMutation = useMutation<ServiceTerms, AxiosError<ServiceTerms>, UpdateServiceTermsParams>({
    onMutate: () => {
      queryClient.setQueryData<ServiceTerms[]>(['service-terms'], d =>
        produce(d, draft => {
          const term = draft?.find(t => t.termKey === 'SYSTEM_MARKETING');
          if (term) {
            term.isAgreed = !term.isAgreed;
          }
        }),
      );
    },
    mutationKey: ['update-service-terms'],
    mutationFn: UserAPI.updateServiceTerms,
    onSuccess: () => {
      refetch();
    },
    onError: () => {
      queryClient.setQueryData<ServiceTerms[]>(['service-terms'], d =>
        produce(d, draft => {
          const term = draft?.find(t => t.termKey === 'SYSTEM_MARKETING');
          if (term) {
            term.isAgreed = !term.isAgreed;
          }
        }),
      );
    },
  });

  useEffect(() => {
    if (initialized) {
      return;
    }

    const initialize = async () => {
      try {
        const response = await NotificationAPI.getNotificationSettings();
        setPushSetting(response);
      } catch {
      } finally {
        setInitialized(true);
      }
    };

    initialize();
  }, [initialized]);

  const toggleMargetingAgreement = () => {
    if (!data?.isAgreed) {
      marketingMutation.mutate({
        termKey: 'SYSTEM_MARKETING',
        isAgreed: !data?.isAgreed,
      });
      return;
    }

    popup.open({
      title: '마케팅 정보 수신 및 활용 동의',
      message:
        '마케팅 정보 수신 및 활용 동의를 거부하면 Peak의 다양한 혜택 정보 안내를 받을 수 없게 됩니다. 정말 동의를 거부하시겠습니까?',
      alignButtons: 'horizontal',
      buttons: [
        {
          text: '취소',
          onPress: () => {},
        },
        {
          text: '확인',
          isActive: true,
          onPress: () => {
            marketingMutation.mutate({
              termKey: 'SYSTEM_MARKETING',
              isAgreed: !data.isAgreed,
            });
          },
        },
      ],
    });
  };

  const handleGoToSetting = () => {
    Linking.openSettings();
  };

  const handlePushSettingPress = (type: keyof PushSetting) => async (value: boolean) => {
    try {
      if (mutation.isPending) {
        return;
      }

      setPushSetting(
        produce(draft => {
          draft[type] = value;
        }),
      );

      await mutation.mutateAsync({ [type]: value });
    } catch {
      setPushSetting(
        produce(draft => {
          draft[type] = !value;
        }),
      );
    }
  };

  const handleRequestPermissionPress = async () => {
    try {
      await OneSignal.Notifications.requestPermission(false);
      if (Platform.OS === 'android') {
        setDeviceConfig(
          produce(draft => {
            draft.isAndroidNotificationPermissionDetermined = true;
          }),
        );
      }
    } catch {}
  };

  if (!initialized) {
    return (
      <View style={[styles.loadingContainer, { paddingBottom: insets.bottom }]}>
        <Loading />
      </View>
    );
  }

  const switchProps: SwitchProps = {
    ...Platform.select({
      ios: {
        trackColor: {
          false: Colors.COOL_GREY_50,
          true: Colors.PRIMARY_BLUE,
        },
        ios_backgroundColor: Colors.COOL_GREY_50,
      },
      android: {
        thumbColor: Colors.WHITE,
        trackColor: {
          false: Colors.COOL_GREY_50,
          true: Colors.PRIMARY_BLUE,
        },
      },
    }),
  };

  const pointerEventsStyle: StyleProp<ViewStyle> = {
    pointerEvents:
      authStatus === AuthorizationStatus.notDetermined ? 'box-only' : mutation.isPending ? 'none' : 'box-none',
  };

  return (
    <View style={styles.container}>
      {authStatus === AuthorizationStatus.denied && (
        <>
          <View style={styles.generalSection}>
            <View style={styles.scaleToFit}>
              <Text style={styles.itemTitle}>{tr('notification.race.setting.title')}</Text>
              <Text style={styles.itemDesc}>{tr('notification.race.setting.desc')}</Text>
            </View>

            <Touchable style={styles.settingButton} onPress={handleGoToSetting}>
              <Text style={styles.settingButtonText}>{tr('label.setting')}</Text>
            </Touchable>
          </View>

          <View style={styles.separator} />
        </>
      )}

      <View>
        <View style={styles.generalSection}>
          <View style={styles.scaleToFit}>
            <Text style={styles.itemTitle}>{tr('notification.general.title')}</Text>
            <Text style={styles.itemDesc}>{tr('notification.general.desc')}</Text>
          </View>

          <Touchable style={pointerEventsStyle} activeOpacity={1.0} onPress={handleRequestPermissionPress}>
            <Switch
              value={authStatus === AuthorizationStatus.notDetermined ? false : pushSetting.allowSystemPush}
              {...switchProps}
              onValueChange={handlePushSettingPress('allowSystemPush')}
            />
          </Touchable>
        </View>

        <View style={styles.separator} />

        <View style={styles.raceSection}>
          <Text style={styles.raceTitle}>{tr('notification.race.title')}</Text>
          <Text style={styles.raceDesc}>{tr('notification.race.desc')}</Text>

          <View style={styles.raceItem}>
            <Text style={styles.raceItemText}>{tr('notification.race.marathon')}</Text>
            <Touchable style={pointerEventsStyle} activeOpacity={1.0} onPress={handleRequestPermissionPress}>
              <Switch
                value={authStatus === AuthorizationStatus.notDetermined ? false : pushSetting.allowMarathonPush}
                {...switchProps}
                onValueChange={handlePushSettingPress('allowMarathonPush')}
              />
            </Touchable>
          </View>

          <View style={styles.raceItem}>
            <Text style={styles.raceItemText}>{tr('notification.race.biking')}</Text>
            <Touchable style={pointerEventsStyle} activeOpacity={1.0} onPress={handleRequestPermissionPress}>
              <Switch
                value={authStatus === AuthorizationStatus.notDetermined ? false : pushSetting.allowCyclingPush}
                {...switchProps}
                onValueChange={handlePushSettingPress('allowCyclingPush')}
              />
            </Touchable>
          </View>

          <View style={styles.raceItem}>
            <Text style={styles.raceItemText}>{tr('notification.race.trail')}</Text>
            <Touchable style={pointerEventsStyle} activeOpacity={1.0} onPress={handleRequestPermissionPress}>
              <Switch
                value={authStatus === AuthorizationStatus.notDetermined ? false : pushSetting.allowTrailRunningPush}
                {...switchProps}
                onValueChange={handlePushSettingPress('allowTrailRunningPush')}
              />
            </Touchable>
          </View>

          <View style={[styles.raceItem, { marginBottom: 0 }]}>
            <Text style={styles.raceItemText}>{tr('notification.race.tracking.hiking')}</Text>
            <Touchable style={pointerEventsStyle} activeOpacity={1.0} onPress={handleRequestPermissionPress}>
              <Switch
                value={authStatus === AuthorizationStatus.notDetermined ? false : pushSetting.allowTrackingHikingPush}
                {...switchProps}
                onValueChange={handlePushSettingPress('allowTrackingHikingPush')}
              />
            </Touchable>
          </View>
        </View>

        {authStatus === AuthorizationStatus.denied && <View style={styles.disabledView} />}
      </View>

      <View style={styles.separator} />

      <View style={styles.generalSection}>
        <View style={styles.scaleToFit}>
          <Text style={styles.itemTitle}>{tr('notification.marketing.title')}</Text>
          {data && (
            <View style={{ flexDirection: 'row' }}>
              <Text style={styles.itemDesc}>{dayjs(data.updatedAt).format('LLL')}</Text>
              <Text style={styles.itemDesc}>{data.isAgreed ? '  동의  ' : '  비동의  '}</Text>
              <Text
                style={[styles.itemDesc, { textDecorationLine: 'underline' }]}
                onPress={() => {
                  showWebView({
                    title: tr('notification.marketing.title'),
                    url: `${Config.WEB_HOST}/policy/marketing`,
                  });
                }}>
                {'약관보기'}
              </Text>
            </View>
          )}
        </View>

        <Touchable
          pointerEvents={marketingMutation.isPending ? 'none' : 'box-only'}
          activeOpacity={1.0}
          onPress={toggleMargetingAgreement}>
          <Switch value={!!data?.isAgreed} {...switchProps} />
        </Touchable>
      </View>
    </View>
  );
};

export default NotificationScreen;
