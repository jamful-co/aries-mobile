import type { CollectionItemInfo } from '@apis/CollectionAPI';
import Collection from '@components/Collection';
import Loading from '@components/Loading';
import Colors from '@constants/Colors';
import RouteNames from '@constants/RouteNames';
import usePopup from '@hooks/usePopup';
import type { MainStackScreenProps } from '@navigators/types';
import Header from '@screens/areaDetail/Header';
import MapPhotoView from '@screens/areaDetail/MapPhotoView';
import styles from '@screens/areaDetail/styles';
import ReservationButton from '@screens/courseDetail/ReservationButton';
import Flag from '@svgs/Flag';
import Location from '@svgs/Location';
import Mountains from '@svgs/Mountains';
import { useQueryClient } from '@tanstack/react-query';
import { sp } from '@utils/index';
import { useEffect } from 'react';
import { Linking, Pressable, ScrollView, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import CurrentWeather from '@screens/areaDetail/CurrentWeather';
import { track } from '@amplitude/analytics-react-native';
import LoggingEvents from '@constants/LoggingEvents';
import WeeklyWeather from '@screens/areaDetail/WeeklyWeather';
import NetworkErrorView from '@components/NetworkErrorView';
import BookmarkButton from '@screens/areaDetail/BookmarkButton';
import { useIntl } from 'react-intl';
import Button from '@components/Button';
import Spacer from '@components/Spacer';
import useAreaInfo from '@screens/areaDetail/hooks/useAreaInfo';
import useUpdateAreaBookmark from '@hooks/useUpdateAreaBookmark';
import UserPhotoList from '@screens/areaDetail/UserPhotoList';
import { tr } from '@utils/intl';
import Bell from '@svgs/Bell';
import dayjs from 'dayjs';
import ChevronRight from '@svgs/ChevronRight';

const AreaDetailScreen = ({
  navigation,
  route: {
    params: { areaId },
  },
}: MainStackScreenProps<RouteNames.AreaDetail>) => {
  const insets = useSafeAreaInsets();
  const popup = usePopup();
  const queryClient = useQueryClient();
  const intl = useIntl();

  const {
    areaInfo,
    photosInfo,
    recommendCollectionInfo,
    currentWeatherInfo,
    weeklyWeatherInfo,
    isPending,
    isSuccess,
    error,
  } = useAreaInfo(areaId);

  useEffect(() => {
    if (!isSuccess) {
      return;
    }

    track(LoggingEvents.ViewedAreaPage, { 'area id': areaInfo?.id, 'area title': areaInfo?.name });
  }, [areaInfo?.id, areaInfo?.name, isSuccess]);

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

  const updateMutation = useUpdateAreaBookmark();

  const handleUpdateBookmark = () => {
    if (!areaInfo) {
      return;
    }

    track(LoggingEvents.PressedBookmarkButton, {
      'bookmark status': !areaInfo.isBookmarked ? 'on' : 'off',
      'area id': areaId,
      'area title': areaInfo.name,
    });

    updateMutation.mutate({
      targetId: areaId,
      isBookmarked: !areaInfo.isBookmarked,
    });
  };

  const handleShowAllCoursesButtonPress = () => {
    navigation.push(RouteNames.AreaMap, { areaId });
  };

  const renderControlInfo = () => {
    if (!areaInfo?.controlInfo) {
      return null;
    }

    const controlInfo = areaInfo.controlInfo;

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

    if (!isSuccess || !areaInfo) {
      if (error?.response?.status === 404) {
        return <View style={styles.invalidAccessErrorView} />;
      }

      return (
        <NetworkErrorView
          onPress={() => {
            queryClient.invalidateQueries({ queryKey: ['area', areaId] });
          }}
        />
      );
    }

    return (
      <ScrollView
        style={styles.container}
        contentContainerStyle={{ paddingBottom: insets.bottom + sp(62) }}
        showsVerticalScrollIndicator={false}>
        {/* 지도 및 대표 사진 */}
        <MapPhotoView areaInfo={areaInfo} collectionInfo={recommendCollectionInfo} />

        {/* 지역 정보 */}
        <View style={styles.areaInfoView}>
          <View style={{ flexDirection: 'row', paddingLeft: sp(24), paddingRight: sp(20) }}>
            <View style={{ flex: 1, marginRight: sp(8) }}>
              <Text style={styles.areaName}>{areaInfo.name}</Text>

              <View style={styles.areaInfo}>
                <Mountains size={sp(18)} style={styles.areaInfoIcon} />
                <Text style={styles.areaInfoPeakText}>{areaInfo.representMetricValue}</Text>
                <Text style={styles.areaInfoPeakName}>{areaInfo.representMetricName}</Text>
              </View>

              <View style={styles.areaInfo}>
                <Location size={sp(18)} style={styles.areaInfoIcon} color={Colors.COOL_GREY_80} />
                <Text style={styles.areaInfoAddress}>{areaInfo.address}</Text>
              </View>

              {!!areaInfo.representTagName && (
                <View style={styles.areaInfo}>
                  <Flag size={sp(18)} style={styles.areaInfoIcon} />
                  <Text style={styles.areaInfoAddress}>{areaInfo.representTagName}</Text>
                </View>
              )}

              {renderControlInfo()}

              <ReservationButton reservationUrl={areaInfo?.reservationUrl} />
            </View>

            <View style={styles.bookmark}>
              <BookmarkButton
                isBookmarked={areaInfo.isBookmarked}
                disabled={updateMutation.isPending}
                onPress={handleUpdateBookmark}
              />
              <Text style={styles.bookmarkCount}>{intl.formatNumber(areaInfo.bookmarkCount)}</Text>
            </View>
          </View>

          {!!currentWeatherInfo && (
            <CurrentWeather
              style={styles.currentWeather}
              data={currentWeatherInfo}
              centerDesc={
                areaInfo.type === 'walking' ? areaInfo.address : areaInfo.representMetricName || tr('label.start.point')
              }
            />
          )}
        </View>

        <View style={styles.separator} />

        {/* 추천 코스 */}
        <Collection
          parentId={areaId}
          title={recommendCollectionInfo?.name ?? ''}
          items={recommendCollectionInfo?.items ?? []}
          onCardPress={handleCardPress}
        />

        <Spacer size={sp(24)} direction="vertical" />

        <Button
          style={styles.showAllCoursesButton}
          labelStyle={styles.showAllCoursesButtonLabel}
          onPress={handleShowAllCoursesButtonPress}>
          {tr('button.all.courses')}
        </Button>

        <Spacer size={sp(40)} direction="vertical" />

        {/* 주간 날씨 정보 */}
        {!!weeklyWeatherInfo && !!currentWeatherInfo && (
          <WeeklyWeather data={weeklyWeatherInfo} currentWeather={currentWeatherInfo} />
        )}

        <View style={styles.spacer} />

        {/* 지역 사진 정보 */}
        <UserPhotoList
          type={'area'}
          targetId={areaId}
          items={photosInfo?.items ?? []}
          totalSize={photosInfo?.total ?? 0}
        />
      </ScrollView>
    );
  };

  return (
    <View style={styles.container}>
      {renderContent()}

      {/* Header */}
      <Header areaInfo={areaInfo} />
    </View>
  );
};

export default AreaDetailScreen;
