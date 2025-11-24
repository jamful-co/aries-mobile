import type { CreateWorkoutJobParams, Workout, WorkoutJob } from '@apis/WorkoutAPI';
import WorkoutAPI from '@apis/WorkoutAPI';
import Button from '@components/Button';
import Loading from '@components/Loading';
import PeakLogo from '@components/PeakLogo';
import ResizableImage from '@components/ResizableImage';
import Touchable from '@components/Touchable';
import Colors from '@constants/Colors';
import Fonts from '@constants/Fonts';
import RouteNames from '@constants/RouteNames';
import useAppState from '@hooks/useAppState';
import usePopup from '@hooks/usePopup';
import usePreviousRoute from '@hooks/usePreviousRoute';
import type { MainStackScreenProps } from '@navigators/types';
import { useNavigation } from '@react-navigation/native';
import type { OptionSheetMethods } from '@screens/workoutShare/OptionSheet';
import OptionSheet from '@screens/workoutShare/OptionSheet';
import VideoShareView from '@screens/workoutShare/VideoShareView';
import WorkoutVideo from '@screens/workoutShare/WorkoutVideo';
import More from '@svgs/More';
import { focusManager, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { delay, sp } from '@utils/index';
import type { AxiosError } from 'axios';
import React, { useEffect, useMemo, useRef } from 'react';
import { Linking, Platform, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import type { PushSetting } from '@apis/NotificationAPI';
import NotificationAPI from '@apis/NotificationAPI';
import { useSetRecoilState } from 'recoil';
import { deviceConfigState } from '@recoils/deviceConfig.recoil';
import { produce } from 'immer';
import { track } from '@amplitude/analytics-react-native';
import LoggingEvents from '@constants/LoggingEvents';
import { queries } from '@queries/index';
import { tr } from '@utils/intl';
import { isEmpty } from 'lodash';
import UserPhotoList from '@screens/workoutShare/UserPhotoList';
import { AuthorizationStatus } from '@services/PedometerService';
import useNotificationStatus from '@hooks/useNotificationStatus';
import { OneSignal } from 'react-native-onesignal';

interface Props {
  workout: Workout;
}

const TabSceneVideo = ({ workout }: Props): JSX.Element => {
  const insets = useSafeAreaInsets();
  const popup = usePopup();
  const queryClient = useQueryClient();
  const sheetRef = useRef<OptionSheetMethods>(null);
  const videoResource = workout.sharedResources?.find(r => r.type === 'horizontalVideo' || r.type === 'verticalVideo');
  const setDeviceConfig = useSetRecoilState(deviceConfigState);

  const { data: jobs, refetch } = useQuery({
    queryKey: ['workout-jobs', workout.id],
    queryFn: () => WorkoutAPI.getReadyJobsByWorkoutId(workout.id),
    refetchInterval: 30 * 1000,
    enabled: !workout.sharedResources?.find(r => r.type.includes('video')),
  });

  const { data } = useQuery({
    queryKey: ['notification-settings'],
    queryFn: NotificationAPI.getNotificationSettings,
  });

  useEffect(() => {
    if ((jobs?.length ?? 0) > 0) {
      return;
    }

    queryClient.invalidateQueries({ queryKey: queries.workouts.detail(workout.id).queryKey });
  }, [queryClient, workout.id, jobs?.length]);

  const updateNotificationSettingsMutation = useMutation<PushSetting, AxiosError<PushSetting>, Partial<PushSetting>>({
    mutationKey: ['update-notification-settings'],
    mutationFn: params => NotificationAPI.updateNotificationSettings(params),
  });

  const authorizationStatus = useNotificationStatus();

  const showPopupIfNeeded = async () => {
    try {
      await delay(2000);

      if (authorizationStatus === AuthorizationStatus.notDetermined) {
        popup.open({
          title: tr('popup.video.complete.title'),
          message: tr('popup.video.complete.message'),
          alignButtons: 'horizontal',
          buttons: [
            { text: tr('popup.button.cancel') },
            {
              text: tr('popup.button.notification'),
              isActive: true,
              onPress: async () => {
                try {
                  const permitted = await OneSignal.Notifications.requestPermission(false);
                  if (Platform.OS === 'android') {
                    setDeviceConfig(
                      produce(draft => {
                        draft.isAndroidNotificationPermissionDetermined = true;
                      }),
                    );
                  }

                  if (permitted) {
                    updateNotificationSettingsMutation.mutate({ allowSystemPush: true });
                    return;
                  }

                  popup.open({
                    title: tr('popup.video.notification.title'),
                    message: tr('popup.video.notification.message'),
                    alignButtons: 'horizontal',
                    buttons: [
                      { text: tr('popup.button.cancel') },
                      {
                        text: tr('popup.button.gotosetting'),
                        isActive: true,
                        onPress: () => {
                          updateNotificationSettingsMutation.mutate({ allowSystemPush: true });
                          Linking.openSettings();
                        },
                      },
                    ],
                  });
                } catch {
                  // TODO: 에러 핸들링을 처리 고민
                }
              },
            },
          ],
        });
      }

      if (authorizationStatus === AuthorizationStatus.authorized) {
        if (data?.allowSystemPush) {
          return;
        }

        popup.open({
          title: tr('popup.video.complete.title'),
          message: tr('popup.video.complete.message'),
          alignButtons: 'horizontal',
          buttons: [
            { text: tr('popup.button.cancel') },
            {
              text: tr('popup.button.notification'),
              isActive: true,
              onPress: () => updateNotificationSettingsMutation.mutate({ allowSystemPush: true }),
            },
          ],
        });

        return;
      }

      if (authorizationStatus === AuthorizationStatus.denied) {
        popup.open({
          title: tr('popup.video.notification.title'),
          message: tr('popup.video.notification.message'),
          alignButtons: 'horizontal',
          buttons: [
            { text: tr('popup.button.cancel') },
            {
              text: tr('popup.button.gotosetting'),
              isActive: true,
              onPress: () => {
                updateNotificationSettingsMutation.mutate({ allowSystemPush: true });
                Linking.openSettings();
              },
            },
          ],
        });
        return;
      }
    } catch {
      // TODO: 에러 핸들링...?
    }
  };

  const createJobMutation = useMutation<WorkoutJob, AxiosError<WorkoutJob>, CreateWorkoutJobParams>({
    mutationKey: ['create-workout-job'],
    mutationFn: params => WorkoutAPI.createWorkoutJob(params),
    onSuccess: async (response, variables) => {
      track(LoggingEvents.CreatedWorkoutMedia, {
        'workout id': response.workoutId,
        'media type': 'video',
        'added photo count': workout.uploadImages?.length ?? 0,
        'video direction': variables.task === 'build_video_horizontal' ? 'horizontal' : 'vertical',
      });

      refetch();
      showPopupIfNeeded();
    },
    onError: (_, params) => {
      popup.open({
        title: tr('popup.video.error.title'),
        message: tr('popup.video.error.message'),
        alignButtons: 'horizontal',
        buttons: [
          {
            text: tr('popup.button.cancel'),
          },
          {
            text: tr('popup.button.retry'),
            isActive: true,
            onPress: () => {
              createJobMutation.mutate(params);
            },
          },
        ],
      });
    },
  });

  const navigation = useNavigation<MainStackScreenProps<RouteNames.WorkoutShare>['navigation']>();
  const previousRoute = usePreviousRoute<RouteNames.WorkoutShare>();

  useEffect(() => {
    navigation.setOptions({
      headerRight: () => {
        if (previousRoute.name !== RouteNames.WorkoutDetail) {
          return null;
        }

        if (!videoResource) {
          return null;
        }

        return (
          <Touchable
            style={{ padding: sp(8), marginRight: sp(8) }}
            onPress={() => {
              sheetRef.current?.open();
            }}>
            <More size={sp(24)} color={Colors.BLACK} />
          </Touchable>
        );
      },
    });
  }, [navigation, popup, previousRoute.name, videoResource]);

  const activeJob = useMemo(() => {
    return jobs?.find(job => job.task.includes('video'));
  }, [jobs]);

  const appState = useAppState();
  useEffect(() => {
    focusManager.setFocused(appState === 'active');
  }, [appState]);

  const handleCreateVideoPress = (type: 'horizontal' | 'vertical') => () => {
    createJobMutation.mutate({
      workoutId: workout.id,
      task: type === 'horizontal' ? 'build_video_horizontal' : 'build_video_vertical',
    });
  };

  const renderContent = () => {
    if (videoResource) {
      const isHorizontal = videoResource.type === 'horizontalVideo';
      return (
        <View style={[styles.videoContainer, { alignItems: 'center', justifyContent: 'center' }]}>
          <WorkoutVideo
            style={{
              width: isHorizontal ? '100%' : undefined,
              height: isHorizontal ? undefined : '100%',
              aspectRatio: isHorizontal ? 1.778 : 0.563,
            }}
            videoUrl={Platform.select({
              ios: videoResource?.downloadUrl ?? '',
              default: videoResource?.dashUrl ?? '',
            })}
            posterUrl={videoResource.thumbUrl ?? ''}
            horizontal={isHorizontal}
          />
        </View>
      );
    }

    return (
      <ResizableImage
        style={styles.videoContainer}
        imageStyle={styles.image}
        source={require('@images/default_3d_map.png')}>
        <PeakLogo style={styles.logo} textColor={Colors.WHITE} />

        {activeJob ? (
          <View style={StyleSheet.absoluteFill}>
            <Loading style={{ marginTop: sp(135) }} size={sp(52)} thickness={sp(4)} gradation={true} />

            <Text style={styles.processingText}>
              {tr('share.creating.video', {
                direction: activeJob.task.includes('horizontal') ? tr('label.horizontal') : tr('label.vertical'),
              })}
            </Text>
          </View>
        ) : (
          <View style={StyleSheet.absoluteFill}>
            <Text style={styles.desc} lineBreakStrategyIOS={'hangul-word'}>
              {tr('share.create.video.guide')}
            </Text>

            <Button
              style={styles.button}
              labelStyle={styles.buttonLabel}
              onPress={handleCreateVideoPress('horizontal')}>
              {tr('share.button.create.video.horizontal')}
            </Button>

            <Button style={styles.button} labelStyle={styles.buttonLabel} onPress={handleCreateVideoPress('vertical')}>
              {tr('share.button.create.video.vertical')}
            </Button>
          </View>
        )}
      </ResizableImage>
    );
  };

  return (
    <>
      <ScrollView style={styles.contaienr} contentContainerStyle={{ paddingBottom: insets.bottom + sp(50) }}>
        {renderContent()}

        {isEmpty(workout.uploadImages) ? (
          <Button
            style={styles.addPhotoButton}
            labelStyle={styles.addPhotoButtonText}
            onPress={() => {
              navigation.navigate(RouteNames.WorkoutEdit, { workoutId: workout.id });
            }}>
            {tr('workout.detail.add.photo')}
          </Button>
        ) : (
          <UserPhotoList images={workout.uploadImages ?? []} />
        )}

        <VideoShareView workout={workout} isProcssing={!!activeJob} />
      </ScrollView>

      {videoResource && <OptionSheet ref={sheetRef} workoutId={workout.id} resourceId={videoResource.id} />}
    </>
  );
};

const styles = StyleSheet.create({
  contaienr: {
    flex: 1,
  },

  videoContainer: {
    aspectRatio: 0.908,
    marginHorizontal: sp(24),
    backgroundColor: Colors.COOL_GREY_10,
    borderRadius: sp(24),
    overflow: 'hidden',
  },

  image: {
    width: '100%',
    height: '100%',
    borderRadius: sp(24),
  },

  desc: {
    ...Fonts.b1B,
    color: Colors.WHITE,
    marginTop: sp(100),
    marginHorizontal: sp(37),
    textAlign: 'center',
    marginBottom: sp(40),
  },

  logo: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    paddingTop: sp(16),
    paddingHorizontal: sp(16),
  },

  button: {
    height: sp(42),
    borderRadius: 100,
    marginHorizontal: sp(66),
    backgroundColor: Colors.COOL_GREY_20,
    marginBottom: sp(10),
  },

  buttonLabel: {
    ...Fonts.b1B,
    color: Colors.PRIMARY_BLUE,
  },

  processingText: {
    ...Fonts.b1B,
    color: Colors.WHITE,
    marginTop: sp(16),
    textAlign: 'center',
  },

  addPhotoButton: {
    marginTop: sp(15),
    marginBottom: sp(20),
    marginHorizontal: sp(24),
    height: sp(48),
    backgroundColor: Colors.COOL_GREY_20,
  },

  addPhotoButtonText: {
    ...Fonts.b2B,
    color: Colors.PRIMARY_BLUE,
  },
});

export default TabSceneVideo;
