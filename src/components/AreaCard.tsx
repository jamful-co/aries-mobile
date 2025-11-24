import ResizableImage from '@components/ResizableImage';
import Colors from '@constants/Colors';
import Fonts from '@constants/Fonts';
import Location from '@svgs/Location';
import { sp } from '@utils/index';
import type { StyleProp, ViewStyle } from 'react-native';
import { Platform, StyleSheet, Text, View } from 'react-native';
import type { AreaInfo } from '@apis/AreaAPI';
import { useState } from 'react';
import Touchable from '@components/Touchable';
import Bookmark from '@svgs/Bookmark';
import { track } from '@amplitude/analytics-react-native';
import LoggingEvents from '@constants/LoggingEvents';
import useUpdateAreaBookmark from '@hooks/useUpdateAreaBookmark';
import { tr } from '@utils/intl';

interface Props {
  data: AreaInfo;
  style?: StyleProp<ViewStyle>;
  activeOpacity?: number;
  onPress: (data: AreaInfo) => void;
  shadow?: boolean;
  onBookmarkPress?: (data: AreaInfo, bookmarked: boolean) => void;
}

const AreaCard = ({ style, data, onPress, activeOpacity, shadow = false, onBookmarkPress }: Props) => {
  const [showPlaceholder, setShowPlaceholder] = useState<boolean>(true);

  const updateMutation = useUpdateAreaBookmark({
    onSuccess: variables => {
      onBookmarkPress?.(data, variables.isBookmarked);
    },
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
      'area id': data.id,
      'area title': data.name,
    });

    updateMutation.mutate({ targetId: data.id, isBookmarked: !data.isBookmarked });
  };

  return (
    <Touchable
      style={[styles.itemContainer, shadow && styles.shadow, style]}
      activeOpacity={activeOpacity}
      onPress={() => onPress(data)}>
      <ResizableImage
        style={styles.itemImageBackground}
        imageStyle={styles.itemImage}
        source={{ uri: data.thumbUrls[0] ?? data.imageUrl }}
        onLoad={handleLoad}
        onError={handleError}>
        {showPlaceholder && <Location size={sp(40)} color={Colors.COOL_GREY_20} />}

        <Touchable style={styles.bookmarkButton} disabled={updateMutation.isPending} onPress={handleBookmarkUpdated}>
          <Bookmark
            stroke={data.isBookmarked ? Colors.WHITE : 'rgba(0, 0, 0, 0.08)'}
            fill={data.isBookmarked ? Colors.PRIMARY_BLUE : Colors.COOL_GREY_20}
          />
        </Touchable>
      </ResizableImage>

      <View style={styles.itemContent}>
        <View>
          <Text style={styles.itemTitle} numberOfLines={3}>
            {data.name}
          </Text>
          <Text style={styles.itemSubTitle}>{data.representMetricValue}</Text>
          <View style={styles.itemRegion}>
            <Location size={sp(14)} color={Colors.COOL_GREY_80} />
            <Text style={styles.itemRegionText}>{data.address}</Text>
          </View>
        </View>

        {data.bookmarkCount > 0 && (
          <Text style={styles.bookmarkCount}>{tr('bookmark.count', { count: data.bookmarkCount })}</Text>
        )}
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

  itemTitle: {
    ...Fonts.b1M,
    color: Colors.PRIMARY_DARK_BLUE,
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
  },

  bookmarkButton: {
    position: 'absolute',
    left: sp(5),
    top: sp(5),
  },

  bookmarkCount: {
    ...Fonts.b2M,
    color: Colors.COOL_GREY_80,
  },
});

export default AreaCard;
