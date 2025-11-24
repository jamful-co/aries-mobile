import { track } from '@amplitude/analytics-react-native';
import type { SearchItem } from '@apis/SearchAPI';
import Button from '@components/Button';
import Loading from '@components/Loading';
import Touchable from '@components/Touchable';
import Colors from '@constants/Colors';
import Fonts from '@constants/Fonts';
import LoggingEvents from '@constants/LoggingEvents';
import RouteNames from '@constants/RouteNames';
import { BottomTabBarHeight } from '@navigators/BottomTabBar';
import type { CourseStackScreenProps } from '@navigators/types';
import { useNavigation } from '@react-navigation/native';
import CourseRequestBanner from '@screens/search/CourseRequestBanner';
import { searchHistoryState } from '@screens/search/recoils/searchHistory.recoil';
import Course from '@svgs/Course';
import Location from '@svgs/Location';
import { sp } from '@utils/index';
import { tr } from '@utils/intl';
import { isEmpty } from 'lodash';
import { useMemo, useRef, useState } from 'react';
import type { ListRenderItemInfo, NativeScrollEvent, NativeSyntheticEvent, ViewToken } from 'react-native';
import { FlatList, StyleSheet, Text, View } from 'react-native';
import { useReanimatedKeyboardAnimation } from 'react-native-keyboard-controller';
import ParsedText from 'react-native-parsed-text';
import Animated, { useAnimatedStyle } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useSetRecoilState } from 'recoil';

interface Props {
  keyword: string;
  data: SearchItem[];
  totalSize: number;
  isLoading: boolean;
  isFetchingNextPage: boolean;
  onEndReached: () => void;
}

const maxSize = 10;

const SearchResult = ({ isLoading, isFetchingNextPage, keyword, data, totalSize, onEndReached }: Props) => {
  const navigation = useNavigation<CourseStackScreenProps<RouteNames.Search>['navigation']>();
  const insets = useSafeAreaInsets();
  const { height } = useReanimatedKeyboardAnimation();
  const setSearchHistory = useSetRecoilState(searchHistoryState);

  const fakeView = useAnimatedStyle(
    () => ({
      backgroundColor: Colors.WHITE,
      height: Math.max(Math.abs(height.value) - BottomTabBarHeight - insets.bottom, 0),
    }),
    [],
  );

  const handleItemPress = (item: SearchItem) => () => {
    setSearchHistory(prev => [item].concat(prev.filter(i => i.id !== item.id)).slice(0, maxSize));

    track(LoggingEvents.PressedSearchItem, { [`${item.type} id`]: item.id, [`${item.type} title`]: item.name });

    if (item.type === 'area') {
      navigation.push(RouteNames.AreaDetail, { areaId: item.id });
    } else {
      navigation.push(RouteNames.CourseDetail, { courseId: item.id });
    }
  };

  const [maxViewableIndex, setMaxViewableIndex] = useState(-1);

  const handleViewableItemsChanged = ({ viewableItems }: { viewableItems: ViewToken[]; changed: ViewToken[] }) => {
    const index = viewableItems.reduce((acc, item) => Math.max(acc, item.index || 0), -1);
    setMaxViewableIndex(index);
  };

  const contentOffset = useRef(0);
  const [scrollDirection, setScrolllDicrection] = useState<'up' | 'down' | 'unknown'>('unknown');

  const showBanner = useMemo(() => {
    if (totalSize > 0 && totalSize <= 15) {
      return true;
    }

    if (totalSize > 15 && maxViewableIndex >= 14 && scrollDirection === 'up') {
      return true;
    }

    return false;
  }, [scrollDirection, totalSize, maxViewableIndex]);

  const handleScroll = ({ nativeEvent }: NativeSyntheticEvent<NativeScrollEvent>) => {
    const maxContentOffset = nativeEvent.contentSize.height - nativeEvent.layoutMeasurement.height;
    const previousContentOffset = contentOffset.current;
    const currentContentOffset = Math.min(Math.max(nativeEvent.contentOffset.y, 0), maxContentOffset);
    const diff = currentContentOffset - previousContentOffset;

    if (diff < 0) {
      setScrolllDicrection('down');
    } else if (diff > 0) {
      setScrolllDicrection('up');
    }

    contentOffset.current = currentContentOffset;
  };

  const renderSeparator = () => <View style={styles.separator} />;
  const renderFooter = () => {
    return (
      <View>
        {isFetchingNextPage && (
          <View style={styles.loading}>
            <Loading size={sp(36)} />
          </View>
        )}

        {!isEmpty(data) && <Animated.View style={fakeView} />}
      </View>
    );
  };

  const renderItem = ({ item }: ListRenderItemInfo<SearchItem>) => {
    return (
      <Touchable style={styles.itemContainer} onPress={handleItemPress(item)}>
        <View style={styles.itemIcon}>
          {item.type === 'area' ? (
            <Location outline={true} color={Colors.COOL_GREY_80} />
          ) : (
            <Course color={Colors.COOL_GREY_80} />
          )}
        </View>

        <View style={styles.itemContent}>
          <ParsedText
            style={styles.itemNameText}
            parse={[
              {
                pattern: new RegExp(keyword.replace(/[&/\\#+()\[\]$~%."*?!<>{}-·]/g, ''), 'i'),
                style: styles.itemNameTextFocused,
              },
            ]}>
            {item.name}
          </ParsedText>
          <Text style={styles.itemAdressText}>
            {item.type === 'area'
              ? `${tr('label.area')} ・ ${item.address}`
              : `${tr('label.course')} ・ ${item.areaName}`}
          </Text>
        </View>
      </Touchable>
    );
  };

  const renderEmpty = () => {
    if (isLoading) {
      return null;
    }

    return (
      <Animated.View style={styles.emptyContainer}>
        <Text style={styles.emptyTitle}>{tr('search.no.result.title')}</Text>
        <Text style={styles.emptyDesc}>{tr('search.no.result.message')}</Text>

        <Button
          style={styles.registerButton}
          labelStyle={styles.registerButtonLabel}
          onPress={() => {
            navigation.navigate(RouteNames.CourseReport);
          }}>
          {tr('button.request.register.course')}
        </Button>
      </Animated.View>
    );
  };

  return (
    <View style={styles.container}>
      <FlatList
        style={styles.listContainer}
        contentContainerStyle={[
          styles.listContentContainer,
          (isLoading || isEmpty(data)) && {
            flexGrow: 0,
            paddingTop: isLoading ? 0 : sp(60),
            paddingBottom: isLoading ? 0 : sp(60),
          },
        ]}
        keyboardShouldPersistTaps={'handled'}
        data={data}
        overScrollMode={'never'}
        bounces={false}
        renderItem={renderItem}
        ItemSeparatorComponent={renderSeparator}
        ListFooterComponent={renderFooter}
        ListEmptyComponent={renderEmpty}
        onEndReached={onEndReached}
        scrollEnabled={!isEmpty(data)}
        onViewableItemsChanged={handleViewableItemsChanged}
        viewabilityConfig={{
          viewAreaCoveragePercentThreshold: 100,
          waitForInteraction: true,
        }}
        onScroll={handleScroll}
        onScrollBeginDrag={() => {}}
        onScrollEndDrag={() => {}}
        onMomentumScrollBegin={() => {}}
        onMomentumScrollEnd={() => {}}
        scrollEventThrottle={16}
      />

      <CourseRequestBanner showBanner={showBanner} />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: Colors.WHITE,
  },

  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
  },

  emptyTitle: {
    ...Fonts.h7,
    color: Colors.PRIMARY_DARK_BLUE,
  },

  emptyDesc: {
    ...Fonts.b1M,
    color: Colors.COOL_GREY_80,
    marginTop: sp(5),
  },

  loading: {
    width: '100%',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: sp(20),
  },

  listContainer: {
    flex: 1,
  },

  listContentContainer: {
    flexGrow: 1,
    paddingTop: sp(24),
    paddingHorizontal: sp(24),
    paddingBottom: sp(90),
  },

  separator: {
    height: sp(24),
  },

  itemContainer: {
    flexDirection: 'row',
  },

  itemIcon: {
    width: sp(49),
    height: sp(49),
    borderRadius: sp(8),
    backgroundColor: Colors.COOL_GREY_10,
    alignItems: 'center',
    justifyContent: 'center',
  },

  itemContent: {
    flex: 1,
    marginTop: sp(4),
    marginLeft: sp(14),
  },

  itemNameText: {
    ...Fonts.b1M,
    color: Colors.PRIMARY_DARK_BLUE,
    marginBottom: sp(3),
  },

  itemNameTextFocused: {
    ...Fonts.b1B,
    color: Colors.PRIMARY_BLUE,
  },

  itemAdressText: {
    ...Fonts.b2M,
    color: Colors.COOL_GREY_80,
  },

  registerButton: {
    marginTop: sp(20),
    height: sp(45),
    paddingHorizontal: sp(20),
    alignSelf: 'center',
    backgroundColor: Colors.COOL_GREY_20,
  },

  registerButtonLabel: {
    color: Colors.PRIMARY_BLUE,
  },
});

export default SearchResult;
