import type { CollectionItemInfo } from '@apis/CollectionAPI';
import type { CourseInfo } from '@apis/CourseAPI';
import CourseCard from '@components/CourseCard';
import Spacer from '@components/Spacer';
import Touchable from '@components/Touchable';
import Colors from '@constants/Colors';
import Fonts from '@constants/Fonts';
import type RouteNames from '@constants/RouteNames';
import BottomSheet, { BottomSheetFlatList } from '@gorhom/bottom-sheet';
import type { MainStackScreenProps } from '@navigators/types';
import { useRoute } from '@react-navigation/native';
import { sp } from '@utils/index';
import { tr } from '@utils/intl';
import type { ListRenderItemInfo } from 'react-native';
import { Image, StyleSheet, Text } from 'react-native';
import Animated, { interpolate, useAnimatedStyle, useSharedValue } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

interface Props {
  snapPoints: number[];
  items: CollectionItemInfo[];
  onRecenterPress: (offsetY?: number) => void;
  showRecenterButton: boolean;
  onActiveCourseChanged: (courseId: number) => void;
}

const MultiCourseListView = ({
  snapPoints,
  items,
  onRecenterPress,
  showRecenterButton,
  onActiveCourseChanged,
}: Props) => {
  const insets = useSafeAreaInsets();
  const route = useRoute<MainStackScreenProps<RouteNames.AreaMap>['route']>();

  const animatedIndex = useSharedValue(1);

  const handleCardPress = (item: CourseInfo) => {
    onActiveCourseChanged(item.id);
  };

  const renderItem = ({ item }: ListRenderItemInfo<CollectionItemInfo>) => {
    return (
      <CourseCard
        parentId={route.params.areaId}
        alias={item.title}
        data={item.content.data as CourseInfo}
        onPress={handleCardPress}
      />
    );
  };

  const animatedStyle = useAnimatedStyle(() => {
    return {
      opacity: interpolate(
        animatedIndex.value,
        snapPoints.map((_, i) => i),
        [1, 1, 0],
      ),
      bottom: interpolate(
        animatedIndex.value,
        snapPoints.map((_, i) => i),
        snapPoints,
      ),
    };
  }, []);

  return (
    <>
      {showRecenterButton && (
        <Animated.View style={[styles.recenterButton, animatedStyle]}>
          <Touchable onPress={() => onRecenterPress(snapPoints[animatedIndex.value])}>
            <Image source={require('@images/recenter.png')} style={styles.recenterImage} />
          </Touchable>
        </Animated.View>
      )}

      <BottomSheet
        index={1}
        snapPoints={snapPoints}
        handleStyle={styles.sheetHandle}
        animatedIndex={animatedIndex}
        handleIndicatorStyle={styles.sheetIndicator}
        backgroundStyle={styles.sheetBackground}>
        <BottomSheetFlatList
          data={items}
          keyExtractor={item => `${item.content.data.id}`}
          renderItem={renderItem}
          contentContainerStyle={[
            styles.listContentContainer,
            {
              paddingBottom: insets.bottom + sp(50),
            },
          ]}
          ListHeaderComponent={() => <Text style={styles.title}>{tr('label.recommend.courses')}</Text>}
          ItemSeparatorComponent={() => <Spacer size={sp(10)} />}
        />
      </BottomSheet>
    </>
  );
};

const styles = StyleSheet.create({
  title: {
    ...Fonts.b1B,
    color: Colors.PRIMARY_DARK_BLUE,
    marginBottom: sp(12),
  },

  sheetHandle: {
    height: sp(33),
  },

  sheetBackground: {
    borderRadius: sp(32),
  },

  sheetIndicator: {
    backgroundColor: Colors.COOL_GREY_50,
  },

  listContentContainer: {
    paddingHorizontal: sp(24),
  },

  recenterButton: {
    position: 'absolute',
    right: 0,
    marginRight: sp(15),
    marginBottom: sp(12),
    borderRadius: sp(100),
  },

  recenterImage: {
    width: sp(48),
    height: sp(48),
  },
});

export default MultiCourseListView;
