import type { CollectionItemInfo } from '@apis/CollectionAPI';
import Collection from '@components/Collection';
import Level from '@components/Level';
import Loading from '@components/Loading';
import Colors from '@constants/Colors';
import Fonts from '@constants/Fonts';
import RouteNames from '@constants/RouteNames';
import usePopup from '@hooks/usePopup';
import type { MainStackScreenProps } from '@navigators/types';
import UserPhotos from '@screens/areaDetail/UserPhotoList';
import ElevationGraph from '@screens/courseDetail/ElevationGraph';
import Header from '@screens/courseDetail/Header';
import MapPhotoView from '@screens/courseDetail/MapPhotoView';
import ReservationButton from '@screens/courseDetail/ReservationButton';
import styles from '@screens/courseDetail/styles';
import Course from '@svgs/Course';
import Location from '@svgs/Location';
import { useQueryClient } from '@tanstack/react-query';
import { sp } from '@utils/index';
import dayjs from 'dayjs';
import { useEffect } from 'react';
import { useIntl } from 'react-intl';
import { Linking, Pressable, ScrollView, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import CurrentWeather from '@screens/areaDetail/CurrentWeather';
import WeeklyWeather from '@screens/areaDetail/WeeklyWeather';
import { track } from '@amplitude/analytics-react-native';
import LoggingEvents from '@constants/LoggingEvents';
import NetworkErrorView from '@components/NetworkErrorView';
import Touchable from '@components/Touchable';
import useCourseInfo from '@screens/courseDetail/hooks/useCourseInfo';
import Button from '@components/Button';
import Start from '@svgs/Start';
import { tr } from '@utils/intl';
import Footer from '@screens/courseDetail/Footer';
import Bell from '@svgs/Bell';
import ChevronRight from '@svgs/ChevronRight';

const CourseDetailScreen = ({
  navigation,
  route: {
    params: { courseId },
  },
}: MainStackScreenProps<RouteNames.CourseDetail>) => {
  const insets = useSafeAreaInsets();
  const popup = usePopup();
  const intl = useIntl();
  const queryClient = useQueryClient();

  const {
    courseInfo,
    photosInfo,
    collectionInfo,
    chartInfo,
    currentWeatherInfo,
    weeklyWeatherInfo,
    surfaceConditionInfo,
    isPending,
    error,
    isSuccess,
  } = useCourseInfo(courseId);

  useEffect(() => {
    if (!isSuccess) {
      return;
    }

    track(LoggingEvents.ViewedCoursePage, {
      'area id': courseInfo?.areaId,
      'area title': courseInfo?.areaName,
      'course id': courseInfo?.id,
      'course title': courseInfo?.name,
    });
  }, [courseInfo?.areaId, courseInfo?.areaName, courseInfo?.id, courseInfo?.name, isSuccess]);

  useEffect(() => {
    if (!error) {
      return;
    }

    if (error.response?.status === 404) {
      popup.open({
        title: tr('popup.no.exist.title'),
        message: tr('popup.no.exist.message'),
        buttons: [
          {
            text: tr('popup.button.ok'),
            isActive: true,
            onPress: () => {
              navigation.goBack();
            },
          },
        ],
      });
    }
  }, [error, navigation, popup]);

  const handleCardPress = ({ title, content }: CollectionItemInfo) => {
    if (content.type === 'area') {
      navigation.push(RouteNames.AreaDetail, { areaId: content.data.id });
    } else {
      track(LoggingEvents.PressedRecommendCourse, {
        'area id': content.data.areaId,
        'area title': content.data.areaName,
        'course id': content.data.id,
        'course title': content.data.name,
        'course theme': title,
      });
      navigation.push(RouteNames.CourseDetail, { courseId: content.data.id });
    }
  };

  const handleAreaPress = () => {
    if (!courseInfo?.areaId) {
      return;
    }

    navigation.push(RouteNames.AreaDetail, { areaId: courseInfo.areaId });
  };

  const renderControlInfo = () => {
    if (!courseInfo?.controlInfo) {
      return null;
    }

    const controlInfo = courseInfo.controlInfo;

    if (!controlInfo.isRealTime && controlInfo.status === 'normal') {
      return null;
    }

    const controlText =
      controlInfo.status === 'partialControlled' ? tr('label.control.partial') : tr('label.control.full');
    const startDate = dayjs(controlInfo.start).format('l');
    const endDate = controlInfo?.end ? dayjs(controlInfo.end).format('l') : '';

    return (
      <View style={styles.restrictionInfo}>
        <Bell size={sp(18)} color={Colors.WARNING} />
        <Pressable
          style={{ flexDirection: 'row', alignItems: 'center' }}
          disabled={!controlInfo?.link}
          onPress={() => {
            if (controlInfo?.link) {
              Linking.openURL(controlInfo.link);
            }
          }}>
          {controlInfo.isRealTime ? (
            <Text style={styles.restrictionRealtime}>{tr('button.realtime.control')}</Text>
          ) : (
            <>
              <Text style={styles.restrictionType}>{`[${controlText}]`}</Text>
              <Text style={styles.restrictionDuration}>{startDate + ' ~ ' + endDate}</Text>
            </>
          )}
          {controlInfo?.link && <ChevronRight size={sp(14)} color={Colors.COOL_GREY_50} />}
        </Pressable>
      </View>
    );
  };

  const renderContent = () => {
    if (isPending) {
      return (
        <View style={styles.loading}>
          <Loading />
        </View>
      );
    }

    if (!isSuccess || !courseInfo) {
      if (error?.response?.status === 404) {
        return <View style={styles.invalidAccessErrorView} />;
      }

      return (
        <NetworkErrorView
          onPress={() => {
            queryClient.invalidateQueries({ queryKey: ['course', courseId] });
          }}
        />
      );
    }

    const durationText = dayjs.duration(courseInfo.durationSeconds, 'second').customFormat();
    const distanceText = intl.formatNumber(courseInfo.distanceInMeter / 1000, {
      style: 'unit',
      unit: 'kilometer',
      unitDisplay: 'short',
      maximumFractionDigits: 2,
      minimumFractionDigits: 2,
    });

    return (
      <ScrollView
        style={styles.container}
        contentContainerStyle={{ paddingBottom: insets.bottom + sp(62) }}
        showsVerticalScrollIndicator={false}>
        {/* 지도 및 대표 사진 */}
        <MapPhotoView courseId={courseInfo.id} mapImageUrl={courseInfo.imageUrl} imageUrls={courseInfo.thumbUrls} />

        {/* 지역 정보 */}
        <View style={styles.courseInfoView}>
          <View style={{ flexDirection: 'row', paddingLeft: sp(24), paddingRight: sp(20) }}>
            <View style={{ flex: 1, marginRight: sp(8) }}>
              <Level lv={courseInfo.difficultyLevel} showLabel={true} showTooltip={true} />

              <Text style={[styles.courseName, courseInfo.name.length >= 30 && Fonts.h7]}>{courseInfo.name}</Text>

              <View style={styles.courseInfo}>
                <Course size={sp(18)} style={styles.courseInfoIcon} color={Colors.COOL_GREY_80} />
                <Text style={styles.courseInfoPeakText}>{distanceText}</Text>
                <Text style={styles.courseInfoPeakName}>
                  {durationText} {tr('label.prediction')}
                </Text>
              </View>

              <View style={styles.courseInfo}>
                <Location size={sp(18)} style={styles.courseInfoIcon} color={Colors.COOL_GREY_80} />
                <Touchable onPress={handleAreaPress}>
                  <Text style={styles.courseInfoAddress}>{courseInfo.areaName}</Text>
                </Touchable>
              </View>

              {renderControlInfo()}

              <ReservationButton reservationUrl={courseInfo.reservationUrl} />
            </View>
          </View>

          {!!currentWeatherInfo && (
            <CurrentWeather
              style={styles.currentWeather}
              data={currentWeatherInfo}
              centerDesc={courseInfo.representMetricName || tr('label.start.point')}
            />
          )}

          <Button
            onPress={() => {
              track(LoggingEvents.PressedCoursePreview, {
                'area id': courseInfo.areaId,
                'area title': courseInfo.areaName,
                'course id': courseId,
                'course title': courseInfo.name,
              });
              navigation.navigate(RouteNames.CourseFlyover, { courseId });
            }}
            style={styles.playButton}>
            <View style={styles.playButtonContainer}>
              <Start size={sp(24)} backgroundColor={Colors.PRIMARY_BLUE} color={Colors.WHITE} />
              <Text style={[Fonts.b2B, styles.playText]}>{tr('button.preview.course')}</Text>
            </View>
          </Button>
        </View>

        <View style={styles.separator} />

        {/* 난이도 */}
        {!!chartInfo && <ElevationGraph chart={chartInfo} />}

        <View style={styles.spacer} />

        {/* 주간 날씨 정보 */}
        {!!currentWeatherInfo && !!weeklyWeatherInfo && !!surfaceConditionInfo && (
          <WeeklyWeather
            data={weeklyWeatherInfo}
            currentWeather={currentWeatherInfo}
            surfaceConditionInfo={surfaceConditionInfo}
          />
        )}

        <View style={styles.spacer} />

        {/* 지역 사진 정보 */}
        <UserPhotos
          type={'course'}
          targetId={courseId}
          items={photosInfo?.items ?? []}
          totalSize={photosInfo?.total ?? 0}
        />

        {/* 추천 코스 */}
        <Collection
          parentId={courseId}
          title={collectionInfo?.name ?? ''}
          items={collectionInfo?.items ?? []}
          onCardPress={handleCardPress}
        />
      </ScrollView>
    );
  };

  return (
    <View style={styles.container}>
      {renderContent()}

      {/* Header */}
      <Header courseInfo={courseInfo} />

      {/* Footer */}
      {isSuccess && <Footer courseInfo={courseInfo} />}
    </View>
  );
};

export default CourseDetailScreen;
