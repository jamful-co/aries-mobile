import { BackHandler, Keyboard, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import styles from './styles';
import Button from '@components/Button';
import type { MainStackScreenProps } from '@navigators/types';
import RouteNames from '@constants/RouteNames';
import type { UpdateWorkoutParams, Workout } from '@apis/WorkoutAPI';
import WorkoutAPI from '@apis/WorkoutAPI';
import { useQueryClient } from '@tanstack/react-query';
import Loading from '@components/Loading';
import dayjs from 'dayjs';
import WorkoutTypeText from '@components/WorkoutTypeText';
import type { WorkoutTitleInputMethods } from '@screens/workoutEdit/WorkoutTitleInput';
import WorkoutTitleInput from '@screens/workoutEdit/WorkoutTitleInput';
import { useCallback, useEffect, useRef, useState } from 'react';
import type { WorkoutDescriptionInputMethods } from '@screens/workoutEdit/WorkoutDescriptionInput';
import WorkoutDescriptionInput from '@screens/workoutEdit/WorkoutDescriptionInput';
import type { WorkoutPhotoSelectionMethods } from '@screens/workoutEdit/WorkoutPhotoSelection';
import WorkoutPhotoSelection from '@screens/workoutEdit/WorkoutPhotoSelection';
import ImageUploadProgressView from '@screens/workoutEdit/ImageUploadProgressView';
import usePopup from '@hooks/usePopup';
import ImageResizer from '@bam.tech/react-native-image-resizer';
import { isAxiosError } from 'axios';
import ExternalAPI from '@apis/ExternalAPI';
import usePreviousRoute from '@hooks/usePreviousRoute';
import type { StackNavigationOptions } from '@react-navigation/stack';
import { TransitionPresets } from '@react-navigation/stack';
import Touchable from '@components/Touchable';
import Close from '@svgs/Close';
import { useFocusEffect, type EventArg } from '@react-navigation/native';
import useQueryRefresh from '@hooks/useQueryRefresh';
import { sp } from '@utils/index';
import { CameraRoll } from '@react-native-camera-roll/camera-roll';
import { track } from '@amplitude/analytics-react-native';
import LoggingEvents from '@constants/LoggingEvents';
import Bugsnag from '@bugsnag/react-native';
import { KeyboardAwareScrollView } from 'react-native-keyboard-controller';
import type { OptionSheetMethods } from '@screens/workoutEdit/OptionSheet';
import OptionSheet from '@screens/workoutEdit/OptionSheet';
import ChevronDown from '@svgs/ChevronDown';
import Colors from '@constants/Colors';
import Fonts from '@constants/Fonts';
import { queries } from '@queries/index';
import useWorkout from '@hooks/useWorkout';
import { tr } from '@utils/intl';

const WorkoutEditScreen = ({ navigation, route }: MainStackScreenProps<RouteNames.WorkoutEdit>) => {
  const insets = useSafeAreaInsets();
  const popup = usePopup();
  const queryClient = useQueryClient();
  const [uploadInfo, setUploadInfo] = useState<{ current: number; total: number } | undefined>();
  const { refreshInfiniteQuery } = useQueryRefresh();
  const sheetRef = useRef<OptionSheetMethods>(null);

  const titleRef = useRef<WorkoutTitleInputMethods>(null);
  const descRef = useRef<WorkoutDescriptionInputMethods>(null);
  const photoSelectionRef = useRef<WorkoutPhotoSelectionMethods>(null);

  const { data, isSuccess } = useWorkout(route.params.workoutId);

  const [isPublic, setIsPublic] = useState<boolean>(!!data?.shareLink);
  useEffect(() => {
    if (!isSuccess) {
      return;
    }

    setIsPublic(data?.shareLink);
  }, [isSuccess, data?.shareLink]);

  const previousRoute = usePreviousRoute<RouteNames.WorkoutEdit>();

  const closeScreen = useCallback(() => {
    navigation.pop(previousRoute.name === RouteNames.Summary ? 2 : 1);
  }, [navigation, previousRoute.name]);

  useEffect(() => {
    const showhHeaderRight =
      previousRoute.name !== RouteNames.WorkoutDetail && previousRoute.name !== RouteNames.WorkoutShare;
    if (!showhHeaderRight) {
      return;
    }

    navigation.setOptions({
      headerRight: () => {
        return (
          <Touchable style={styles.headerCloseButton} onPress={closeScreen}>
            <Close />
          </Touchable>
        );
      },
    });
  }, [closeScreen, navigation, previousRoute.name, route.key]);

  // 변경 사항이 있는지 체크
  const detectChange = useCallback((): boolean => {
    const cachedWorkout = queryClient.getQueryData<Workout | undefined>(
      queries.workouts.detail(route.params.workoutId).queryKey,
    );

    // 제목이 달라졌는지 확인
    if (cachedWorkout?.title !== titleRef.current?.getTitle()) {
      return true;
    }

    // 설명이 달라졌는지 확인
    if (cachedWorkout?.description !== descRef.current?.getDescription()) {
      return true;
    }

    // 사진이 달라졌는지 확인
    const selectedPhotoItems = photoSelectionRef.current?.getPhotos().filter(p => p.selected);
    if ((cachedWorkout?.uploadImages?.length ?? 0) !== (selectedPhotoItems?.length ?? 0)) {
      return true;
    }

    if (!selectedPhotoItems?.every(p => p.path.includes('https://'))) {
      return true;
    }

    // 공개 범위 설정이 달라졌는지 확인
    if (isPublic !== cachedWorkout?.shareLink) {
      return true;
    }

    return false;
  }, [isPublic, queryClient, route.params.workoutId]);

  useFocusEffect(
    useCallback(() => {
      const subscription = BackHandler.addEventListener('hardwareBackPress', () => {
        closeScreen();
        return true;
      });
      return () => subscription.remove();
    }, [closeScreen]),
  );

  useEffect(() => {
    const handleBeforeRemove = async (
      e: EventArg<
        'beforeRemove',
        true,
        {
          action: Readonly<{
            type: string;
            payload?: object | undefined;
            source?: string | undefined;
            target?: string | undefined;
          }>;
        }
      >,
    ) => {
      const hasUnsavedChange = detectChange();
      if (!hasUnsavedChange) {
        return;
      }

      // 키보드를 내린다.
      Keyboard.dismiss();

      // Prevent default behavior of leaving the screen
      e.preventDefault();

      popup.open({
        title: tr('popup.save.change.title'),
        message: tr('popup.save.change.message'),
        alignButtons: 'horizontal',
        buttons: [
          {
            text: tr('popup.button.leave'),
            onPress: () => navigation.dispatch(e.data.action),
          },
          {
            text: tr('popup.button.leave.cancel'),
            isActive: true,
          },
        ],
      });
    };

    navigation.addListener('beforeRemove', handleBeforeRemove);

    return () => {
      navigation.removeListener('beforeRemove', handleBeforeRemove);
    };
  }, [navigation, popup, detectChange]);

  // TODO: 에러는 나중에 별도로 처리 예정
  if (!isSuccess) {
    return (
      <View style={styles.loadingContainer}>
        <Loading />
      </View>
    );
  }

  const handleClosePress = () => {
    titleRef.current?.setFocus(false);
    descRef.current?.setFocus(false);
    closeScreen();
  };

  const prepareImages = async () => {
    // 선택된 이미지 중에서 서버 이미지와 로컬 이미지를 분리한다.
    const [serverImages, localImages] = (photoSelectionRef.current?.getPhotos() ?? []).reduce(
      (acc, photo) => {
        if (!photo.selected) {
          return acc;
        }

        acc[photo.path.includes('https://') ? 0 : 1].push(photo);
        return acc;
      },
      [[] as ImageInfo[], [] as ImageInfo[]],
    );

    const uploadedImages = await (async function () {
      const resizedImages: ImageInfo[] = [];

      // 로컬에서 추가된 이미지를 리사이즈 한다.
      for (const photo of localImages) {
        try {
          const imagePath = photo.path.startsWith('ph://')
            ? (await CameraRoll.iosGetImageDataById(photo.path)).node.image.filepath
            : photo.path;

          if (typeof imagePath === 'string') {
            const response = await ImageResizer.createResizedImage(
              imagePath,
              1920,
              1920,
              'JPEG',
              100,
              0,
              undefined,
              true,
            );

            // width, height 가 null 이 되는 경우가 있어서 이 경우에는 리사이즈한 이미지를 처리하지 않도록 한다.
            if (typeof response.width !== 'number' || typeof response.height !== 'number') {
              throw new Error(`incorrect image layout - width: ${response.width}, height: ${response.height} `);
            }

            resizedImages.push({
              path: response.uri,
              width: response.width,
              height: response.height,
            });
          }
        } catch (error) {
          Bugsnag.notify({ name: 'Image Resize Error', message: (error as any)?.message ?? 'unknown error' });
        }
      }

      if (resizedImages.length < 1) {
        return [];
      }

      // 이미지 업로드를 위한 pre-signed url 을 생성한다.
      const uploadUrls = await WorkoutAPI.createImageUploadUrls(resizedImages.map(() => ({ fileType: 'jpeg' })));

      const result: ImageInfo[] = [];

      // 리사이즈 한 이미지를 업로드 한다.
      for (const [index, urlInfo] of uploadUrls.entries()) {
        setUploadInfo({ current: index + 1, total: uploadUrls.length });

        try {
          const response = await ExternalAPI.uploadImageToS3(urlInfo.uploadUrl, resizedImages[index].path);
          if (response.respInfo.status === 200) {
            result.push({
              path: urlInfo.path,
              width: resizedImages[index].width,
              height: resizedImages[index].height,
            });
          }
        } catch {}
      }

      return result;
    })();

    // 기존 서버 이미지 url 과 새로 업로드 된 이미지 url 을 병합한다.
    return serverImages.concat(uploadedImages);
  };

  const saveWorkout = async (incldueImages: boolean = true) => {
    try {
      const params: UpdateWorkoutParams = {
        workoutId: route.params.workoutId,
        title: titleRef.current?.getTitle(),
        description: descRef.current?.getDescription(),
        images: [],
        shareLink: isPublic ?? data.shareLink,
      };

      if (incldueImages) {
        params.images = await prepareImages();
      } else {
        setUploadInfo({ current: 0, total: 0 });
      }

      const updatedWorkout = await WorkoutAPI.updateWorkout(params);

      await track(LoggingEvents.EditedWorkoutInformation, {
        'workout id': updatedWorkout.id,
        'workout type': updatedWorkout.content.type,
        'workout info visibility': updatedWorkout.shareLink ? 'public' : 'privacy',
        'added photo count': updatedWorkout.uploadImages?.length ?? 0,
        'added description character count': updatedWorkout.description.length,
      }).promise;

      photoSelectionRef.current?.setPhotos(updatedWorkout?.uploadImages ?? []);
      await queryClient.setQueryData(queries.workouts.detail(route.params.workoutId).queryKey, updatedWorkout);

      refreshInfiniteQuery(['home-feed']);

      if (previousRoute.name === RouteNames.Summary) {
        await track(LoggingEvents.StartedSharingWorkout).promise;
        closeScreen();
        navigation.navigate(RouteNames.WorkoutShare, { workoutId: data.id, canGoBack: false });
        return;
      }

      closeScreen();
    } catch (error) {
      if (isAxiosError(error)) {
        popup.open({
          title: tr('popup.resave.workout.title'),
          message: tr('popup.resave.workout.message'),
          alignButtons: 'horizontal',
          buttons: [
            {
              text: tr('popup.button.cancel'),
            },
            {
              text: tr('popup.button.retry'),
              isActive: true,
              onPress: () => {
                saveWorkout(incldueImages);
              },
            },
          ],
        });
      }
    } finally {
      setUploadInfo(undefined);
    }
  };

  const handleSavePress = () => {
    const photos = photoSelectionRef.current?.getPhotos() ?? [];

    if (photos.length > 0 && photos.every(p => !p.selected)) {
      popup.open({
        title: tr('popup.save.no.photo.title'),
        message: tr('popup.save.no.photo.message'),
        alignButtons: 'horizontal',
        buttons: [
          {
            text: tr('popup.button.cancel'),
          },
          {
            text: tr('popup.button.save.no.photo'),
            isActive: true,
            onPress: () => {
              saveWorkout(false);
            },
          },
        ],
      });
      return;
    }

    if (photos.reduce((acc, p) => (p.selected ? acc + 1 : acc), 0) > 10) {
      popup.open({
        title: tr('popup.max.photo.title'),
        message: tr('popup.max.photo.message'),
        buttons: [
          {
            text: tr('popup.button.ok'),
            isActive: true,
          },
        ],
      });
      return;
    }

    saveWorkout();
  };

  return (
    <>
      <View style={styles.container}>
        <KeyboardAwareScrollView
          style={styles.container}
          contentContainerStyle={styles.contentContainer}
          keyboardDismissMode="on-drag">
          {/* 운동 시작 시간 */}
          <Text style={styles.startDateText}>{dayjs(data.content.startDate).format('LLLL')}</Text>

          {/* 운동 종류 */}
          <WorkoutTypeText style={styles.workoutTypeText} type={data.content.type} />

          {/* 제목 */}
          <WorkoutTitleInput ref={titleRef} title={data.title} />

          {/* 설명 */}
          <WorkoutDescriptionInput ref={descRef} description={data.description} />

          {/* 사진 */}
          <WorkoutPhotoSelection
            ref={photoSelectionRef}
            serverImages={data.uploadImages ?? []}
            workout={data.content}
          />

          {/* 공개 범위 설정 */}
          <View style={styles.visibilityControl}>
            <Text style={{ ...Fonts.b1B, color: Colors.PRIMARY_DARK_BLUE }}>{tr('label.public.scope')}</Text>

            <Touchable
              style={styles.visibilityControlButton}
              onPress={() => {
                sheetRef.current?.open();
              }}>
              <Text style={styles.visibilityControlButtonLabel}>
                {isPublic ? tr('workout.edit.public.access') : tr('workout.edit.private.access')}
              </Text>
              <ChevronDown size={sp(16)} color={Colors.PRIMARY_BLUE} />
            </Touchable>
          </View>
        </KeyboardAwareScrollView>

        {/* 저장 버튼 */}
        <View style={[styles.footer, { paddingBottom: insets.bottom + sp(16) }]}>
          <Button style={styles.saveButton} onPress={handleSavePress}>
            {tr('label.save')}
          </Button>

          {previousRoute.name === RouteNames.Summary && (
            <Touchable onPress={handleClosePress}>
              <Text style={styles.laterButtonText}>{tr('label.save.later')}</Text>
            </Touchable>
          )}
        </View>
      </View>

      <OptionSheet ref={sheetRef} isPublic={isPublic} setIsPublic={setIsPublic} />

      {!!uploadInfo && <ImageUploadProgressView no={uploadInfo.current} totalSize={uploadInfo.total} />}
    </>
  );
};

export const WorkoutEditScreenOptions = ({
  navigation,
  route,
}: MainStackScreenProps<RouteNames.WorkoutEdit>): StackNavigationOptions => {
  const routes = navigation.getState().routes;
  const previousRouteName = routes[routes.findIndex(r => r.key === route.key) - 1]?.name;
  const direction =
    previousRouteName === RouteNames.WorkoutDetail || previousRouteName === RouteNames.WorkoutShare
      ? 'horizontal'
      : 'vertical';

  return {
    ...(direction === 'horizontal' ? TransitionPresets.SlideFromRightIOS : TransitionPresets.ModalSlideFromBottomIOS),
    gestureEnabled: direction === 'horizontal',
    headerLeft: direction === 'vertical' ? () => null : undefined,
    headerTitle: tr('screen.title.workout.edit'),
  };
};

export default WorkoutEditScreen;
