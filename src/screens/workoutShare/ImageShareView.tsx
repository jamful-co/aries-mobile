import Colors from '@constants/Colors';
import Fonts from '@constants/Fonts';
import IconButton from '@screens/workoutShare/IconButton';
import { getInstalledApps, sp } from '@utils/index';
import type { ReactNode, RefObject } from 'react';
import React, { useEffect, useRef, useState } from 'react';
import { Platform, ScrollView, StyleSheet, View } from 'react-native';
import type { ShareOptions, ShareSingleOptions } from 'react-native-share';
import { Social } from 'react-native-share';
import Share from 'react-native-share';
import PhotoService from '@services/PhotoService';
import { CameraRoll } from '@react-native-camera-roll/camera-roll';
import { RESULTS, openSettings } from 'react-native-permissions';
import usePopup from '@hooks/usePopup';
import Config from 'react-native-config';
import { captureRef } from 'react-native-view-shot';
import type { SharePhotoContent } from 'react-native-fbsdk-next';
import { ShareDialog } from 'react-native-fbsdk-next';
import type { CaptureViewMethods } from '@screens/workoutShare/CaptureView';
import type { CompletedViewMethods } from '@screens/workoutShare/CompletedView';
import CompletedView from '@screens/workoutShare/CompletedView';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import type { UpdateWorkoutParams, Workout } from '@apis/WorkoutAPI';
import WorkoutAPI from '@apis/WorkoutAPI';
import type { AxiosError } from 'axios';
import Clipboard from '@react-native-clipboard/clipboard';
import { useToast } from '@components/Toast/ToastContext';
import LoggingEvents from '@constants/LoggingEvents';
import { track } from '@amplitude/analytics-react-native';
import { queries } from '@queries/index';
import { tr } from '@utils/intl';

interface Props {
  captureViewRef: RefObject<CaptureViewMethods>;
  workout: Workout;
}

const ImageShareView = ({ captureViewRef, workout }: Props): JSX.Element => {
  const queryClient = useQueryClient();
  const popup = usePopup();
  const toast = useToast();
  const [apps, setApps] = useState<string[]>([]);
  const completedViewRef = useRef<CompletedViewMethods>(null);

  const mutation = useMutation<Workout, AxiosError<Workout>, UpdateWorkoutParams>({
    mutationKey: ['update-workout'],
    mutationFn: WorkoutAPI.updateWorkout,
  });

  useEffect(() => {
    getInstalledApps().then(appNames => setApps(appNames));
  }, []);

  const savePreview = async () => {
    try {
      track(LoggingEvents.SharedWorkoutMedia, {
        sns: 'save',
        'media type': 'image',
      });

      const stickerRef = captureViewRef.current?.getStickerRef();
      if (!stickerRef) {
        return;
      }

      let permission = await PhotoService.checkPermission();
      if (permission === RESULTS.DENIED) {
        permission = await PhotoService.requestPermission();
        if (permission === RESULTS.DENIED) {
          return;
        }
      }

      if (permission === RESULTS.UNAVAILABLE) {
        return;
      }

      if (permission === RESULTS.BLOCKED) {
        popup.open({
          title: tr('popup.access.media.title'),
          message: tr('popup.access.media.message'),
          alignButtons: 'horizontal',
          buttons: [
            {
              text: tr('popup.button.cancel'),
            },
            {
              text: tr('popup.button.gotosetting'),
              isActive: true,
              onPress: openSettings,
            },
          ],
        });
        return;
      }

      const url = await captureRef(stickerRef, {
        format: 'png',
      });

      track(LoggingEvents.CreatedWorkoutMedia, {
        'workout id': workout.id,
        'media type': 'image',
      });

      await CameraRoll.save(url, { type: 'photo' });
      completedViewRef.current?.show();
    } catch {
      // TODO: 나중에 에러 핸들링 필요.
      // Alert.alert('저장 실패', '이유를 찾아봅시다.');
    }
  };

  const shareToFacebook = async () => {
    try {
      track(LoggingEvents.SharedWorkoutMedia, {
        sns: 'facebook',
        'media type': 'image',
      });

      const stickerRef = captureViewRef.current?.getStickerRef();
      if (!stickerRef) {
        return;
      }

      const url = await captureRef(stickerRef, {
        format: 'png',
      });

      track(LoggingEvents.CreatedWorkoutMedia, {
        'workout id': workout.id,
        'media type': 'image',
      });

      const contentInfo: SharePhotoContent = {
        contentType: 'photo',
        photos: [
          {
            imageUrl: url,
            userGenerated: true,
          },
        ],
      };

      const canShow = await ShareDialog.canShow(contentInfo);
      if (canShow) {
        await ShareDialog.show(contentInfo);
      }
    } catch (error) {
      // TODO: 이거 별도 처리 필요.
      // Alert.alert('Share fail with error: ' + error);
    }
  };

  const shareToInstagram = async () => {
    try {
      track(LoggingEvents.SharedWorkoutMedia, {
        sns: 'instagram',
        'media type': 'image',
      });

      const stickerRef = captureViewRef.current?.getStickerRef();
      if (!stickerRef) {
        return;
      }

      if (Platform.OS === 'ios') {
        const permission = await PhotoService.requestPermission();
        if (permission === RESULTS.BLOCKED) {
          popup.open({
            title: tr('popup.access.media.title'),
            message: tr('popup.access.media.message'),
            alignButtons: 'horizontal',
            buttons: [
              {
                text: tr('popup.button.cancel'),
              },
              {
                text: tr('popup.button.gotosetting'),
                isActive: true,
                onPress: openSettings,
              },
            ],
          });
          return;
        }
      }

      const base64String = await captureRef(stickerRef, {
        format: 'png',
        result: 'data-uri',
      });

      track(LoggingEvents.CreatedWorkoutMedia, {
        'workout id': workout.id,
        'media type': 'image',
      });

      const shareOptions: ShareSingleOptions = {
        type: 'image/png',
        url: base64String.replace(/(\r\n|\n|\r)/gm, ''),
        social: Social.Instagram,
        appId: Config.FACEBOOK_APP_ID,
      };

      await Share.shareSingle(shareOptions);
    } catch (error) {
      // TODO: 나중에 에러 핸들링 필요.
      // Alert.alert('공유 실패', '이유를 찾아봅시다.');
    }
  };

  const shareToInstagramStory = async () => {
    try {
      track(LoggingEvents.SharedWorkoutMedia, {
        sns: 'instagram story',
        'media type': 'image',
      });

      const backgroundRef = captureViewRef.current?.getBackgroundRef();
      if (!backgroundRef) {
        return;
      }

      const base64String = await captureRef(backgroundRef, {
        format: 'jpg',
        result: 'data-uri',
      });

      track(LoggingEvents.CreatedWorkoutMedia, {
        'workout id': workout.id,
        'media type': 'image',
      });

      const shareOptions: ShareSingleOptions = {
        backgroundImage: base64String.replace(/(\r\n|\n|\r)/gm, ''),
        social: Social.InstagramStories,
        appId: Config.FACEBOOK_APP_ID,
      };

      await Share.shareSingle(shareOptions);
    } catch (error) {
      // TODO: 나중에 에러 핸들링 필요.
      // Alert.alert('공유 실패', '이유를 찾아봅시다.');
    }
  };

  const shareToKakaotalk = () => {
    track(LoggingEvents.SharedWorkoutMedia, {
      sns: 'kakaotalk',
      'media type': 'image',
    });

    openShare();
  };

  const shareToTiktok = async () => {
    try {
      track(LoggingEvents.SharedWorkoutMedia, {
        sns: 'tiktok',
        'media type': 'image',
      });

      const stickerRef = captureViewRef.current?.getStickerRef();
      if (!stickerRef) {
        return;
      }

      const url = await captureRef(stickerRef, {
        format: 'png',
      });

      track(LoggingEvents.CreatedWorkoutMedia, {
        'workout id': workout.id,
        'media type': 'image',
      });

      await Share.open({
        url,
        type: 'image/png',
      });
    } catch (error) {
      // TODO: 실패한 경우에 대한 처리 필요?
    }
  };

  const openShare = async () => {
    try {
      const stickerRef = captureViewRef.current?.getStickerRef();
      if (!stickerRef) {
        return;
      }

      const url = await captureRef(stickerRef, {
        format: 'png',
      });

      track(LoggingEvents.CreatedWorkoutMedia, {
        'workout id': workout.id,
        'media type': 'image',
      });

      // TODO: title, message 는 차후에 수정
      const title = tr('share.image.title');
      const options: ShareOptions = Platform.select({
        ios: {
          activityItemSources: [
            {
              placeholderItem: {
                type: 'url',
                content: url,
              },
              item: {
                default: {
                  type: 'url',
                  content: url,
                },
              },
              linkMetadata: {
                image: url,
                title,
              },
            },
          ],
          failOnCancel: false,
        },
        default: {
          title,
          url,
          failOnCancel: false,
        },
      });

      await Share.open(options);
    } catch {
      // TODO: 실패한 경우에 대한 처리 필요?
    }
  };

  const shareLink = () => {
    track(LoggingEvents.SharedWorkoutMedia, {
      sns: 'link',
      'media type': 'image',
    });

    if (workout.shareLink) {
      Clipboard.setString(workout.shareLinkUrl ?? '');
      toast.show(tr('toast.link.copied'));
      return;
    }

    if (mutation.isPending) {
      return;
    }

    popup.open({
      title: tr('popup.public.access.title'),
      message: tr('popup.public.access.message'),
      alignButtons: 'horizontal',
      buttons: [
        {
          text: tr('popup.button.cancel'),
        },
        {
          text: tr('popup.button.change'),
          isActive: true,
          onPress: async () => {
            try {
              const updatedWorkout = await mutation.mutateAsync({ workoutId: workout.id, shareLink: true });
              queryClient.setQueryData(queries.workouts.detail(workout.id).queryKey, updatedWorkout);

              Clipboard.setString(updatedWorkout.shareLinkUrl ?? '');
              toast.show(tr('share.copy.link'));
            } catch {
              // TODO: 에러 처리...?
            }
          },
        },
      ],
    });
  };

  return (
    <>
      <View style={styles.listContainer}>
        <ScrollView
          contentContainerStyle={styles.listContentContainer}
          horizontal={true}
          showsHorizontalScrollIndicator={false}>
          {apps.reduce((acc, appName) => {
            if (appName === 'facebook') {
              acc.push(
                <IconButton
                  key={'facebook'}
                  iconName="facebook"
                  label={tr('label.facebook')}
                  onPress={shareToFacebook}
                />,
              );
            }

            if (appName === 'instagram') {
              acc.push(
                <IconButton
                  key={'instagram'}
                  iconName="instagram"
                  label={tr('label.instagram')}
                  onPress={shareToInstagram}
                />,
              );
              acc.push(
                <IconButton
                  key={'instagram-story'}
                  iconName="instagram"
                  label={tr('label.instagram.story')}
                  onPress={shareToInstagramStory}
                />,
              );
            }

            if (appName === 'kakaotalk') {
              acc.push(
                <IconButton
                  key={'kakaotalk'}
                  iconName="kakaotalk"
                  label={tr('label.kakaotalk')}
                  onPress={shareToKakaotalk}
                />,
              );
            }

            if (appName === 'tiktok') {
              acc.push(
                <IconButton key={'tiktok'} iconName="tiktok" label={tr('label.tiktok')} onPress={shareToTiktok} />,
              );
            }

            return acc;
          }, [] as ReactNode[])}
          <IconButton iconName="download" label={tr('label.save')} onPress={savePreview} />
          <IconButton iconName="link" label={tr('label.link')} onPress={shareLink} />
          <IconButton iconName="more" label={tr('label.show.more')} onPress={openShare} />
        </ScrollView>
      </View>

      <CompletedView ref={completedViewRef} />
    </>
  );
};

const styles = StyleSheet.create({
  listContainer: {
    height: sp(132),
  },

  changeImageButton: {
    alignSelf: 'center',
    paddingHorizontal: sp(20),
    paddingVertical: sp(16),
    backgroundColor: Colors.COOL_GREY_20,
    borderRadius: sp(32),
    marginTop: sp(12),
    marginBottom: sp(16),
  },

  changeImageText: {
    width: sp(155),
    textAlign: 'center',
    ...Fonts.b1B,
    color: Colors.PRIMARY_BLUE,
  },

  listContentContainer: {
    paddingTop: sp(12),
    paddingHorizontal: sp(24),
  },
});

export default ImageShareView;
