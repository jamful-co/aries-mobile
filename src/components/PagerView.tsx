import Colors from '@constants/Colors';
import { sp } from '@utils/index';
import { useState } from 'react';
import type { ListRenderItem, ListRenderItemInfo, StyleProp, ViewStyle } from 'react-native';
import { StyleSheet, View } from 'react-native';
import Animated, { runOnJS, useAnimatedScrollHandler, useDerivedValue, useSharedValue } from 'react-native-reanimated';

interface Props<ItemT> {
  style?: StyleProp<ViewStyle>;
  contentContainerStyle?: StyleProp<ViewStyle>;
  pages: ItemT[];
  offset: number;
  gap: number;
  pageWidth: number;
  onIndexChanged?: (index: number) => void;
  renderPageItem: ListRenderItem<ItemT>;
  showIndicator?: boolean;
}

const PagerView = <T,>({
  style,
  contentContainerStyle,
  pages,
  pageWidth,
  offset,
  gap,
  renderPageItem,
  onIndexChanged,
  showIndicator = false,
}: Props<T>) => {
  const scrollOffset = useSharedValue(0);
  const [pageIndex, setPageIndex] = useState<number>(0);

  const handleScroll = useAnimatedScrollHandler(event => {
    scrollOffset.value = event.contentOffset.x;
  });

  const handleIndexChanged = (newPageIndex: number) => {
    if (pageIndex === newPageIndex) {
      return;
    }

    setPageIndex(newPageIndex);
    onIndexChanged?.(newPageIndex);
  };

  useDerivedValue(() => {
    runOnJS(handleIndexChanged)(Math.round(scrollOffset.value / (pageWidth + gap)));
  });

  const renderItem = (info: ListRenderItemInfo<T>) => {
    return (
      <View
        style={{
          width: pageWidth,
          marginHorizontal: gap / 2,
        }}>
        {renderPageItem(info)}
      </View>
    );
  };

  return (
    <View>
      <Animated.FlatList
        style={style}
        automaticallyAdjustContentInsets={false}
        contentContainerStyle={[
          contentContainerStyle,
          {
            paddingHorizontal: offset,
          },
        ]}
        data={pages}
        decelerationRate="fast"
        horizontal
        keyExtractor={(_, index) => `page__${index}`}
        onScroll={handleScroll}
        pagingEnabled
        renderItem={renderItem}
        snapToInterval={pageWidth + gap}
        snapToAlignment="start"
        showsHorizontalScrollIndicator={false}
      />

      {showIndicator && (
        <View style={styles.indicatorContainer}>
          {pages.map((_, i) => {
            const backgroundColor = i === pageIndex ? Colors.PRIMARY_BLUE : Colors.COOL_GREY_50;
            return (
              <View
                key={`indicator-${i}`}
                style={[
                  styles.indicatorDot,
                  {
                    backgroundColor,
                  },
                ]}
              />
            );
          })}
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  indicatorContainer: {
    marginTop: sp(10),
    alignSelf: 'center',
    borderRadius: sp(24),
    height: sp(24),
    backgroundColor: Colors.COOL_GREY_10,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: sp(10),
    flexDirection: 'row',
  },

  indicatorDot: {
    width: sp(8),
    height: sp(8),
    margin: sp(4),
    borderRadius: sp(4),
  },
});

export default PagerView;
