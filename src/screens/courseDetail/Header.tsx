import { track } from '@amplitude/analytics-react-native';
import type { CourseInfo } from '@apis/CourseAPI';
import Touchable from '@components/Touchable';
import Colors from '@constants/Colors';
import LoggingEvents from '@constants/LoggingEvents';
import type RouteNames from '@constants/RouteNames';
import type { MainStackScreenProps } from '@navigators/types';
import { useNavigation } from '@react-navigation/native';
import ChevronLeft from '@svgs/ChevronLeft';
import Share from '@svgs/Share';
import { sp } from '@utils/index';
import { Platform, StyleSheet, View } from 'react-native';
import Config from 'react-native-config';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import type { ShareOptions } from 'react-native-share';
import RNShare from 'react-native-share';

interface Props {
  courseInfo?: CourseInfo;
}

const Header = ({ courseInfo }: Props) => {
  const navigation = useNavigation<MainStackScreenProps<RouteNames.CourseDetail>['navigation']>();
  const insets = useSafeAreaInsets();

  const handleBackPress = () => {
    navigation.goBack();
  };

  const handleSharePress = () => {
    if (!courseInfo) {
      return;
    }

    track(LoggingEvents.SharedCourse, {
      'area id': courseInfo.areaId,
      'area title': courseInfo.areaName,
      'course id': courseInfo.id,
      'course title': courseInfo.name,
    });

    const title = courseInfo.name;
    const url = `${Config.WEB_HOST}/course/${courseInfo.id}`;
    const options: ShareOptions = Platform.select({
      ios: {
        activityItemSources: [
          {
            placeholderItem: { type: 'url', content: url },
            item: {
              default: { type: 'url', content: url },
            },
            subject: {
              default: title,
            },
            linkMetadata: { originalUrl: url, url, title },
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

    RNShare.open(options);
  };

  return (
    <View
      pointerEvents="box-none"
      style={[
        styles.container,
        {
          top: insets.top,
        },
      ]}>
      <Touchable style={styles.iconButton} onPress={handleBackPress}>
        <ChevronLeft size={sp(16)} />
      </Touchable>

      <Touchable style={styles.iconButton} onPress={handleSharePress}>
        <Share size={sp(16)} />
      </Touchable>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    left: 0,
    right: 0,
    paddingVertical: sp(10),
    paddingHorizontal: sp(14),
    flexDirection: 'row',
    justifyContent: 'space-between',
  },

  iconButton: {
    width: sp(38),
    height: sp(38),
    borderRadius: sp(20),
    backgroundColor: Colors.WHITE,
    ...Platform.select({
      ios: {
        shadowOffset: {
          width: 0,
          height: sp(4),
        },
        shadowRadius: sp(8),
        shadowColor: 'rgba(0, 0, 0, 0.15)',
        shadowOpacity: 1,
      },
    }),
    alignItems: 'center',
    justifyContent: 'center',
  },
});

export default Header;
