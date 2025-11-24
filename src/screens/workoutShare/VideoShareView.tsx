import { track } from '@amplitude/analytics-react-native';
import type { UpdateWorkoutParams, Workout } from '@apis/WorkoutAPI';
import WorkoutAPI from '@apis/WorkoutAPI';
import { useToast } from '@components/Toast/ToastContext';
import LoggingEvents from '@constants/LoggingEvents';
import usePopup from '@hooks/usePopup';
import { queries } from '@queries/index';
import { CameraRoll } from '@react-native-camera-roll/camera-roll';
import Clipboard from '@react-native-clipboard/clipboard';
import type { CompletedViewMethods } from '@screens/workoutShare/CompletedView';
import CompletedView from '@screens/workoutShare/CompletedView';
import DownloadView from '@screens/workoutShare/DownloadView';
import IconButton from '@screens/workoutShare/IconButton';
import PhotoService from '@services/PhotoService';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { delay, getInstalledApps, sp } from '@utils/index';
import { tr } from '@utils/intl';
import type { AxiosError } from 'axios';
import type { ReactNode } from 'react';
import React, { useEffect, useRef, useState } from 'react';
import { Platform, ScrollView, StyleSheet, View } from 'react-native';
import ReactNativeBlobUtil from 'react-native-blob-util';
import Config from 'react-native-config';
import type { ShareVideoContent } from 'react-native-fbsdk-next';
import { ShareDialog } from 'react-native-fbsdk-next';
import { RESULTS, openSettings } from 'react-native-permissions';
import type { ShareSingleOptions } from 'react-native-share';
import Share, { Social, type ShareOptions } from 'react-native-share';

interface Props {
  workout: Workout;
  isProcssing: boolean;
}

const VideoShareView = ({ workout, isProcssing }: Props): JSX.Element => {
  const queryClient = useQueryClient();
  const popup = usePopup();
  const toast = useToast();
  const [progress, setProgress] = useState(0);
  const [apps, setApps] = useState<string[]>([]);
  const completedViewRef = useRef<CompletedViewMethods>(null);

  const mutation = useMutation<Workout, AxiosError<Workout>, UpdateWorkoutParams>({
    mutationKey: ['update-workout'],
    mutationFn: WorkoutAPI.updateWorkout,
  });

  useEffect(() => {
    getInstalledApps().then(appNames => setApps(appNames));
  }, []);

  const videoResource = workout.sharedResources?.find(r => r.type === 'horizontalVideo' || r.type === 'verticalVideo');

  const canShare = () => {
    if (isProcssing) {
      popup.open({
        title: tr('popup.video.creating.title'),
        message: tr('popup.video.creating.message'),
        buttons: [{ text: tr('popup.button.ok'), isActive: true }],
      });

      return false;
    }

    if (!videoResource) {
      popup.open({
        title: tr('popup.video.share.title'),
        message: tr('popup.video.share.message'),
        buttons: [{ text: tr('popup.button.ok'), isActive: true }],
      });

      return false;
    }

    return true;
  };

  const downloadVideo = async (downloadUrl: string) => {
    setProgress(0.01);

    const response = await ReactNativeBlobUtil.config({
      fileCache: true,
      session: 'video',
      appendExt: 'mp4',
    })
      .fetch('GET', downloadUrl)
      .progress((received, total) => {
        setProgress(parseInt(received, 10) / parseInt(total, 10));
      });

    setProgress(1);

    return response;
  };

  const shareToInstagram = async () => {
    try {
      if (!canShare()) {
        return;
      }

      track(LoggingEvents.SharedWorkoutMedia, {
        sns: 'instagram',
        'media type': 'video',
        'video direction': videoResource!.type === 'horizontalVideo' ? 'horizontal' : 'vertical',
      });

      if (Platform.OS === 'ios') {
        const permission = await PhotoService.requestPermission();
        if (permission === RESULTS.BLOCKED) {
          popup.open({
            title: tr('popup.access.video.share.title'),
            message: tr('popup.access.video.share.message'),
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

      const downloadUrl = videoResource?.downloadUrl;
      if (!downloadUrl) {
        return;
      }

      const response = await downloadVideo(downloadUrl);
      setProgress(0);

      const shareOptions: ShareSingleOptions = {
        type: 'video/*',
        url: '',
        social: Social.Instagram,
        appId: Config.FACEBOOK_APP_ID,
      };

      if (Platform.OS === 'ios') {
        shareOptions.url = await CameraRoll.save(response.path(), { type: 'video' });
      } else {
        shareOptions.url = `file://${response.path()}`;
      }

      await Share.shareSingle(shareOptions);
    } catch {
      popup.open({
        title: tr('popup.video.share.error.title'),
        message: tr('popup.video.share.error.message'),
        buttons: [{ text: tr('popup.button.ok'), isActive: true }],
      });
    }
  };

  const shareToInstagramStory = async () => {
    try {
      if (!canShare()) {
        return;
      }

      track(LoggingEvents.SharedWorkoutMedia, {
        sns: 'instagram story',
        'media type': 'video',
        'video direction': videoResource!.type === 'horizontalVideo' ? 'horizontal' : 'vertical',
      });

      const downloadUrl = videoResource?.downloadUrl;
      if (!downloadUrl) {
        return;
      }

      const response = await downloadVideo(downloadUrl);
      setProgress(0);

      const shareOptions: ShareSingleOptions = {
        type: 'video/*',
        backgroundVideo: Platform.select({
          ios: response.path(),
          android: `file://${response.path()}`,
        }),
        social: Social.InstagramStories,
        appId: Config.FACEBOOK_APP_ID,
      };

      await Share.shareSingle(shareOptions);
    } catch {
      popup.open({
        title: tr('popup.video.share.error.title'),
        message: tr('popup.video.share.error.message'),
        buttons: [{ text: tr('popup.button.ok'), isActive: true }],
      });
    }
  };

  const shareToFacebook = async () => {
    try {
      if (!canShare()) {
        return;
      }

      track(LoggingEvents.SharedWorkoutMedia, {
        sns: 'facebook',
        'media type': 'video',
        'video direction': videoResource!.type === 'horizontalVideo' ? 'horizontal' : 'vertical',
      });

      const downloadUrl = videoResource?.downloadUrl;
      if (!downloadUrl) {
        return;
      }

      const response = await downloadVideo(downloadUrl);
      setProgress(0);

      const contentInfo: ShareVideoContent = {
        contentType: 'video',
        video: {
          localUrl: '',
        },
      };

      if (Platform.OS === 'ios') {
        const videoUrl = await CameraRoll.save(response.path(), { type: 'video' });
        contentInfo.video.localUrl = `assets-library://asset/asset.mp4?id=${
          videoUrl.replace('ph://', '').split('/')[0]
        }&ext=mp4`;
      } else {
        contentInfo.video.localUrl = `file://${response.path()}`;
      }

      const canShow = await ShareDialog.canShow(contentInfo);
      if (canShow) {
        await ShareDialog.show(contentInfo);
      }
    } catch {
      popup.open({
        title: tr('popup.video.share.error.title'),
        message: tr('popup.video.share.error.message'),
        buttons: [{ text: tr('popup.button.ok'), isActive: true }],
      });
    }
  };

  const saveVideo = async () => {
    if (!canShare()) {
      return;
    }

    track(LoggingEvents.SharedWorkoutMedia, {
      sns: 'save',
      'media type': 'video',
      'video direction': videoResource!.type === 'horizontalVideo' ? 'horizontal' : 'vertical',
    });

    const downloadUrl = videoResource?.downloadUrl;
    if (!downloadUrl) {
      return;
    }

    let permission = await PhotoService.checkPermission();
    if (permission === RESULTS.DENIED) {
      permission = await PhotoService.requestPermission();
    }

    if (permission === RESULTS.DENIED) {
      return;
    }

    if (permission === RESULTS.UNAVAILABLE) {
      // TODO: 이런 케이스가 있는지 확인 필요.
      return;
    }

    if (permission === RESULTS.BLOCKED) {
      popup.open({
        title: tr('popup.access.video.share.title'),
        message: tr('popup.access.video.share.message'),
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

    try {
      const response = await downloadVideo(downloadUrl);

      await CameraRoll.save(response.path(), { type: 'video' });
      setProgress(0);

      await delay(300);

      completedViewRef.current?.show();
    } catch {
      setProgress(0);
      popup.open({
        title: tr('popup.viddeo.download.error.title'),
        message: tr('popup.viddeo.download.error.message'),
        buttons: [{ text: tr('popup.button.ok'), isActive: true }],
      });
    } finally {
      ReactNativeBlobUtil.session('video').dispose();
    }
  };

  const shareToKakaotalk = async () => {
    if (!canShare()) {
      return;
    }

    track(LoggingEvents.SharedWorkoutMedia, {
      sns: 'kakaotalk',
      'media type': 'video',
      'video direction': videoResource!.type === 'horizontalVideo' ? 'horizontal' : 'vertical',
    });

    openShare();
  };

  const shareToTiktok = async () => {
    if (!canShare()) {
      return;
    }

    track(LoggingEvents.SharedWorkoutMedia, {
      sns: 'tiktok',
      'media type': 'video',
      'video direction': videoResource!.type === 'horizontalVideo' ? 'horizontal' : 'vertical',
    });

    openShare();
  };

  const openShare = async () => {
    try {
      if (!canShare()) {
        return;
      }

      const downloadUrl = videoResource?.downloadUrl;
      if (!downloadUrl) {
        return;
      }

      const response = await downloadVideo(downloadUrl);
      setProgress(0);

      await delay(300);

      const filePath = Platform.select({
        android: `file://${response.path()}`,
        default: response.path(),
      });

      const title = '동영상 공유';
      const options: ShareOptions = Platform.select({
        ios: {
          activityItemSources: [
            {
              placeholderItem: {
                type: 'url',
                content: filePath,
              },
              item: {
                default: {
                  type: 'url',
                  content: filePath,
                },
              },
              linkMetadata: {
                title,
                video: filePath,
              },
            },
          ],
          failOnCancel: false,
        },
        default: {
          title,
          url: filePath,
          type: 'video/mp4',
          failOnCancel: false,
        },
      });

      await Share.open(options);
    } catch {
      setProgress(0);
      popup.open({
        title: tr('popup.viddeo.download.error.title'),
        message: tr('popup.viddeo.download.error.message'),
        buttons: [{ text: tr('popup.button.ok'), isActive: true }],
      });
    }
  };

  const shareLink = () => {
    track(LoggingEvents.SharedWorkoutMedia, {
      sns: 'link',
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
              toast.show(tr('toast.link.copied'));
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
      <View style={styles.container}>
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
          {!!videoResource && <IconButton iconName="download" label={tr('label.save.noun')} onPress={saveVideo} />}
          <IconButton iconName="link" label={tr('label.link')} onPress={shareLink} />
          <IconButton iconName="more" label={tr('label.show.more')} onPress={openShare} />
        </ScrollView>
      </View>

      {progress > 0 && <DownloadView progress={progress} />}
      <CompletedView ref={completedViewRef} />
    </>
  );
};

const styles = StyleSheet.create({
  container: {
    height: sp(132),
  },

  listContentContainer: {
    paddingTop: sp(12),
    paddingHorizontal: sp(24),
  },
});

export default VideoShareView;
