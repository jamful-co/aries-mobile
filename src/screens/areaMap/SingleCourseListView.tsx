import type { CollectionItemInfo } from '@apis/CollectionAPI';
import type { CourseInfo } from '@apis/CourseAPI';
import CourseCard from '@components/CourseCard';
import Spacer from '@components/Spacer';
import Touchable from '@components/Touchable';
import Colors from '@constants/Colors';
import Fonts from '@constants/Fonts';
import RouteNames from '@constants/RouteNames';
import type { MainStackScreenProps } from '@navigators/types';
import { useNavigation, useRoute } from '@react-navigation/native';
import Course from '@svgs/Course';
import { sp } from '@utils/index';
import { tr } from '@utils/intl';
import { useCallback, useEffect, useMemo, useRef } from 'react';
import type { ListRenderItemInfo, ViewToken } from 'react-native';
import { FlatList, Image, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

interface Props {
  activeCourseId: number;
  items: CollectionItemInfo[];
  showRecenterButton: boolean;
  onModeChange: () => void;
  onRecenterPress: (offsetY: number) => void;
  onActiveCourseChanged: (courseId: number) => void;
}

const SingleCourseListView = ({
  activeCourseId,
  items,
  showRecenterButton,
  onModeChange,
  onRecenterPress,
  onActiveCourseChanged,
}: Props) => {
  const insets = useSafeAreaInsets();
  const dimensions = useWindowDimensions();
  const navigation = useNavigation<MainStackScreenProps<RouteNames.AreaMap>['navigation']>();
  const route = useRoute<MainStackScreenProps<RouteNames.AreaMap>['route']>();
  const listRef = useRef<FlatList>(null);

  const itemWidth = dimensions.width - sp(24) * 2;
  const itemGap = sp(12);
  const snapToOffsets = useMemo(() => items.map((x, i) => i * itemWidth + itemGap * i), [itemGap, itemWidth, items]);

  useEffect(() => {
    const indexToScroll = items.findIndex(x => x.content.data.id === activeCourseId);
    if (indexToScroll < 0) {
      return;
    }

    listRef.current?.scrollToIndex({
      index: indexToScroll,
      animated: false,
    });
  }, [activeCourseId, items]);

  const getItemLayout = useCallback(
    (
      _: ArrayLike<CollectionItemInfo> | null | undefined,
      index: number,
    ): { length: number; offset: number; index: number } => ({
      index,
      length: itemWidth,
      offset: (itemWidth + itemGap) * index,
    }),
    [itemWidth, itemGap],
  );

  const renderItem = ({ item }: ListRenderItemInfo<CollectionItemInfo>) => {
    return (
      <CourseCard
        parentId={route.params.areaId}
        style={[styles.courseCard, { width: itemWidth }]}
        alias={item.title}
        data={item.content.data as CourseInfo}
        activeOpacity={1}
        onPress={() => {
          navigation.push(RouteNames.CourseDetail, { courseId: item.content.data.id });
        }}
        shadow={true}
      />
    );
  };

  const handleViewableItemsChanged = ({ viewableItems }: { viewableItems: ViewToken[]; changed: ViewToken[] }) => {
    const activeIndex = viewableItems.find(v => v.isViewable)?.index ?? -1;
    if (activeIndex < 0) {
      return;
    }

    onActiveCourseChanged(items[activeIndex].content.data.id);
  };

  return (
    <View style={[styles.container, { bottom: insets.bottom + sp(23) }]}>
      <View pointerEvents="box-none" style={styles.top}>
        <Touchable style={styles.modeButton} onPress={onModeChange}>
          <Course color={Colors.BLACK} size={sp(13)} />
          <Text style={styles.modeButtonLabel}>{tr('label.all.courses')}</Text>
        </Touchable>

        {showRecenterButton && (
          <Touchable style={styles.recenter} onPress={() => onRecenterPress(sp(300))}>
            <Image source={require('@images/recenter.png')} />
          </Touchable>
        )}
      </View>

      <FlatList
        ref={listRef}
        data={items}
        initialScrollIndex={Math.max(
          items.findIndex(x => x.content.data.id === activeCourseId),
          0,
        )}
        getItemLayout={getItemLayout}
        pagingEnabled={true}
        keyExtractor={item => `${item.content.data.id}`}
        showsHorizontalScrollIndicator={false}
        horizontal={true}
        snapToInterval={dimensions.width}
        decelerationRate={0}
        snapToOffsets={snapToOffsets}
        snapToAlignment={'center'}
        renderItem={renderItem}
        contentContainerStyle={styles.listContentContainer}
        ItemSeparatorComponent={() => <Spacer size={sp(12)} direction="horizontal" />}
        onViewableItemsChanged={handleViewableItemsChanged}
        viewabilityConfig={{
          viewAreaCoveragePercentThreshold: 100,
          waitForInteraction: true,
        }}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    left: 0,
    right: 0,
  },

  listContentContainer: {
    paddingHorizontal: sp(24),
    paddingVertical: sp(10),
  },

  top: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: sp(2),
  },

  modeButton: {
    marginLeft: sp(24),
    flexDirection: 'row',
    alignSelf: 'flex-end',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: sp(8),
    paddingVertical: sp(7),
    borderRadius: sp(8),
    backgroundColor: Colors.WHITE,
  },

  modeButtonLabel: {
    ...Fonts.b2B,
    color: Colors.PRIMARY_DARK_BLUE,
    marginLeft: sp(2),
  },

  recenter: {
    width: sp(48),
    height: sp(48),
    marginRight: sp(15),
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: sp(100),
  },

  courseCard: {
    backgroundColor: Colors.WHITE,
    borderRadius: sp(8),
    borderColor: Colors.WHITE,
    padding: 5,
  },
});

export default SingleCourseListView;
