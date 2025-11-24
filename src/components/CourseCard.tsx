import ResizableImage from '@components/ResizableImage';
import Colors from '@constants/Colors';
import Fonts from '@constants/Fonts';
import Level from '@components/Level';
import Location from '@svgs/Location';
import { sp } from '@utils/index';
import type { StyleProp, ViewStyle } from 'react-native';
import { Platform, StyleSheet, Text, View } from 'react-native';
import type { CourseInfo } from '@apis/CourseAPI';
import dayjs from 'dayjs';
import { useIntl } from 'react-intl';
import { useState } from 'react';
import Course from '@svgs/Course';
import Touchable from '@components/Touchable';
import Bookmark from '@svgs/Bookmark';
import { track } from '@amplitude/analytics-react-native';
import LoggingEvents from '@constants/LoggingEvents';
import useUpdateCourseBookmark from '@hooks/useUpdateCourseBookmark';
import { tr } from '@utils/intl';

interface Props {
  style?: StyleProp<ViewStyle>;
  alias?: string;
  data: CourseInfo;
  activeOpacity?: number;
  onPress: (data: CourseInfo) => void;
  parentId?: number;
  shadow?: boolean;
  onBookmarkPress?: (data: CourseInfo, bookmarked: boolean) => void;
}

const CourseCard = ({
  style,
  alias,
  data,
  onPress,
  activeOpacity,
  parentId,
  shadow = false,
  onBookmarkPress,
}: Props) => {
  const intl = useIntl();
  const [showPlaceholder, setShowPlaceholder] = useState<boolean>(true);

  const updateMutation = useUpdateCourseBookmark({
    onSuccess: variables => {
      onBookmarkPress?.(data, variables.isBookmarked);
    },
  });

  const duration = dayjs.duration(data.durationSeconds, 'second');
  const durationText = duration.customFormat();
  const distanceText = intl.formatNumber(data.distanceInMeter / 1000, {
    style: 'unit',
    unit: 'kilometer',
    unitDisplay: 'short',
    maximumFractionDigits: 2,
  });

  const handleLoad = () => {
    setShowPlaceholder(false);
  };

  const handleError = () => {
    setShowPlaceholder(true);
  };

  const handleBookmarkUpdated = () => {
    track(LoggingEvents.PressedBookmarkButton, {
      'bookmark status': !data.isBookmarked ? 'on' : 'off',
      'area id': data.areaId,
      'area title': data.areaName,
      'course id': data.id,
      'course title': data.name,
    });

    updateMutation.mutate({
      targetId: data.id,
      areaId: data.areaId,
      parentId,
      isBookmarked: !data.isBookmarked,
    });
  };

  return (
    <Touchable
      style={[styles.itemContainer, shadow && styles.shadow, style]}
      activeOpacity={activeOpacity}
      onPress={() => onPress(data)}>
      <ResizableImage
        style={styles.itemImageBackground}
        imageStyle={styles.itemImage}
        source={{ uri: data.imageUrl }}
        onLoad={handleLoad}
        onError={handleError}>
        {showPlaceholder && <Course size={sp(40)} color={Colors.COOL_GREY_20} />}

        <Touchable style={styles.bookmarkButton} disabled={updateMutation.isPending} onPress={handleBookmarkUpdated}>
          <Bookmark
            stroke={data.isBookmarked ? Colors.WHITE : 'rgba(0, 0, 0, 0.08)'}
            fill={data.isBookmarked ? Colors.PRIMARY_BLUE : Colors.COOL_GREY_20}
          />
        </Touchable>
      </ResizableImage>

      <View style={styles.itemContent}>
        <View style={{ flex: 1 }}>
          {!!alias && <Text style={styles.itemDesc}>{alias}</Text>}

          <Text style={styles.itemTitle} numberOfLines={3}>
            {data.name}
          </Text>

          <View style={styles.itemSubTitleWrapper}>
            <Text style={styles.itemSubTitle}>{durationText}</Text>
            <View style={styles.separator} />
            <Text style={styles.itemSubTitle}>{data.durationSeconds > 0 ? distanceText : '-'}</Text>
          </View>

          <View style={styles.itemRegion}>
            <Location size={sp(14)} color={Colors.COOL_GREY_80} />
            <Text style={styles.itemRegionText} numberOfLines={1}>
              {data.areaName}
            </Text>
          </View>
        </View>

        <View>
          <Level lv={data.difficultyLevel} showLabel={true} />
          {data.bookmarkCount > 0 && (
            <Text style={styles.bookmarkCount}>{tr('bookmark.count', { count: data.bookmarkCount })}</Text>
          )}
        </View>
      </View>
    </Touchable>
  );
};

const styles = StyleSheet.create({
  shadow: Platform.select({
    ios: {
      shadowOffset: {
        width: 0,
        height: sp(4),
      },
      shadowRadius: sp(8),
      shadowColor: 'rgba(0, 0, 0, 0.05)',
      shadowOpacity: 1,
    },
    default: {
      elevation: 1,
    },
  }),

  itemContainer: {
    flexDirection: 'row',
    backgroundColor: Colors.WHITE,
  },

  itemImageBackground: {
    backgroundColor: Colors.COOL_GREY_10,
    alignItems: 'center',
    justifyContent: 'center',
    width: sp(134),
    height: sp(204),
    borderRadius: sp(8),
    overflow: 'hidden',
  },

  itemImage: {
    width: '100%',
    height: '100%',
  },

  itemContent: {
    flex: 1,
    marginLeft: sp(12),
    paddingVertical: sp(8),
    justifyContent: 'space-between',
  },

  itemDesc: {
    ...Fonts.b3B,
    color: Colors.PRIMARY_BLUE,
    marginBottom: sp(5),
  },

  itemTitle: {
    ...Fonts.b1M,
    color: Colors.PRIMARY_DARK_BLUE,
  },

  itemSubTitleWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
  },

  itemSubTitle: {
    ...Fonts.b2M,
    color: Colors.COOL_GREY_80,
    marginVertical: sp(5),
  },

  itemRegion: {
    flexDirection: 'row',
    alignItems: 'center',
  },

  itemRegionText: {
    flex: 1,
    ...Fonts.b2M,
    color: Colors.COOL_GREY_80,
    marginLeft: sp(2),
  },

  baseText: {
    ...Fonts.b2M,
    color: Colors.COOL_GREY_80,
  },

  itemLevel: {
    flexDirection: 'row',
    alignItems: 'center',
  },

  itemReview: {
    flexDirection: 'row',
  },

  separator: {
    width: sp(1),
    backgroundColor: Colors.COOL_GREY_20,
    marginHorizontal: sp(8),
    height: sp(12),
  },

  bookmarkButton: {
    position: 'absolute',
    left: sp(5),
    top: sp(5),
  },

  bookmarkCount: {
    ...Fonts.b2M,
    color: Colors.COOL_GREY_80,
    marginTop: sp(8),
  },
});

export default CourseCard;
