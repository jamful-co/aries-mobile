import type { CourseInfo } from '@apis/CourseAPI';
import Button from '@components/Button';
import Colors from '@constants/Colors';
import Fonts from '@constants/Fonts';
import { sp } from '@utils/index';
import { Platform, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import useUpdateBookmarkMutation from '@hooks/useUpdateCourseBookmark';
import { track } from '@amplitude/analytics-react-native';
import LoggingEvents from '@constants/LoggingEvents';
import { useIntl } from 'react-intl';
import Bookmark from '@svgs/Bookmark';
import Touchable from '@components/Touchable';
import type { MainStackScreenProps } from '@navigators/types';
import RouteNames from '@constants/RouteNames';
import { useNavigation } from '@react-navigation/native';
import GeolocationService from '@services/GeolocationService';
import NativeUtil from '@utils/NativeUtil';
import usePopup from '@hooks/usePopup';
import { tr } from '@utils/intl';
import useCurrentWorkout from '@hooks/useCurrentWorkout';

interface Props {
  courseInfo?: CourseInfo;
}

const Footer = ({ courseInfo }: Props) => {
  const intl = useIntl();
  const insets = useSafeAreaInsets();
  const popup = usePopup();
  const updateMutation = useUpdateBookmarkMutation();
  const navigation = useNavigation<MainStackScreenProps<RouteNames.CourseDetail>['navigation']>();
  const currentWorkout = useCurrentWorkout();

  if (!courseInfo) {
    return null;
  }

  const handleUpdateBookmark = () => {
    if (!courseInfo) {
      return;
    }

    track(LoggingEvents.PressedBookmarkButton, {
      'bookmark status': !courseInfo.isBookmarked ? 'on' : 'off',
      'area id': courseInfo.areaId,
      'area title': courseInfo.areaName,
      'course id': courseInfo.id,
      'course title': courseInfo.name,
    });

    updateMutation.mutate({
      targetId: courseInfo.id,
      areaId: courseInfo.areaId,
      isBookmarked: !courseInfo.isBookmarked,
    });
  };

  const handleFollowButton = async () => {
    try {
      track(LoggingEvents.PressedCourseNavigation, {
        'area id': courseInfo.areaId,
        'area title': courseInfo.areaName,
        'course id': courseInfo.id,
        'course title': courseInfo.name,
      });

      if (currentWorkout) {
        popup.open({
          title: tr('popup.cannot.follow.title'),
          message: tr('popup.cannot.follow.message'),
          buttons: [
            {
              text: tr('popup.button.ok'),
              isActive: true,
            },
          ],
        });
        return;
      }

      const status = await GeolocationService.requestAuthorization();
      let initialPosition: [number, number] = [127.010677, 37.4899087]; // 하품 싱글즈 위치

      if (status === 3 || status === 4) {
        try {
          const { coords } = await GeolocationService.getCurrentPosition({
            timeout: 1,
            maximumAge: 5000,
          });
          initialPosition = [coords.longitude, coords.latitude];
        } catch {}
      }

      if (Platform.OS === 'ios') {
        navigation.navigate(RouteNames.Workout, { courseId: courseInfo.id, initialPosition });
        return;
      }

      const enabled = await NativeUtil.isBatteryOptEnabled();
      if (!enabled) {
        navigation.navigate(RouteNames.Workout, { courseId: courseInfo.id, initialPosition });
        return;
      }

      popup.open({
        title: tr('popup.battery.optimization.title'),
        message: tr('popup.battery.optimization.message'),
        alignButtons: 'horizontal',
        buttons: [
          {
            text: tr('popup.button.cancel'),
            onPress: () => {
              navigation.navigate(RouteNames.Workout, { courseId: courseInfo.id, initialPosition });
            },
          },
          {
            text: tr('popup.button.ok'),
            isActive: true,
            onPress: () => {
              NativeUtil.requestDisableBatteryOptimization().finally(() => {
                navigation.navigate(RouteNames.Workout, { courseId: courseInfo.id, initialPosition });
              });
            },
          },
        ],
      });
    } catch (error) {
      // TODO: 에러 핸들링을 어떻게 할지 고민 필요
    }
  };

  return (
    <View style={[styles.container, { paddingBottom: insets.bottom + sp(15) }]}>
      <View style={styles.bookmark}>
        <Touchable
          style={[
            styles.bookmarkButton,
            { backgroundColor: courseInfo.isBookmarked ? Colors.PRIMARY_BLUE : Colors.COOL_GREY_10 },
          ]}
          disabled={updateMutation.isPending}
          onPress={handleUpdateBookmark}>
          <Bookmark
            size={sp(30)}
            fill={courseInfo.isBookmarked ? Colors.WHITE : Colors.COOL_GREY_50}
            stroke={'rgba(0, 0, 0, 0.08)'}
          />
        </Touchable>

        <Text style={styles.bookmarkCount}>{intl.formatNumber(courseInfo.bookmarkCount)}</Text>
      </View>

      <Button style={styles.followButton} onPress={handleFollowButton}>
        따라가기
      </Button>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    paddingVertical: sp(15),
    paddingHorizontal: sp(24),
  },

  bookmarkButton: {
    width: sp(46),
    height: sp(46),
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: sp(100),
  },

  bookmark: {
    alignItems: 'center',
  },

  bookmarkCount: {
    ...Fonts.b2M,
    color: Colors.COOL_GREY_80,
    marginTop: sp(3),
  },

  followButton: {
    flex: 1,
    marginLeft: sp(12),
  },
});

export default Footer;
