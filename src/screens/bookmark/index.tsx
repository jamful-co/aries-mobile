import { track } from '@amplitude/analytics-react-native';
import type { AreaInfo } from '@apis/AreaAPI';
import type { BookmarkType, UserBookmark } from '@apis/BookmarkAPI';
import BookmarkAPI from '@apis/BookmarkAPI';
import type { CourseInfo } from '@apis/CourseAPI';
import AreaCard from '@components/AreaCard';
import Button from '@components/Button';
import CourseCard from '@components/CourseCard';
import Loading from '@components/Loading';
import Colors from '@constants/Colors';
import LoggingEvents from '@constants/LoggingEvents';
import RouteNames from '@constants/RouteNames';
import useQueryRefresh from '@hooks/useQueryRefresh';
import type { CourseStackParamList, MainTabScreenProps } from '@navigators/types';
import { queries } from '@queries/index';
import type { NavigatorScreenParams } from '@react-navigation/native';
import { useFocusEffect, useScrollToTop } from '@react-navigation/native';
import styles from '@screens/bookmark/styles';
import type { InfiniteData, QueryKey } from '@tanstack/react-query';
import { useInfiniteQuery } from '@tanstack/react-query';
import { tr } from '@utils/intl';
import type { AxiosError } from 'axios';
import { useCallback, useMemo, useRef, useState } from 'react';
import type { ListRenderItemInfo } from 'react-native';
import { FlatList, RefreshControl, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

const BookmarkScreen = ({ navigation }: MainTabScreenProps<RouteNames.Bookmark>) => {
  const insets = useSafeAreaInsets();
  const [isRefreshing, setIsRefreshing] = useState<boolean>(false);
  const { refreshInfiniteQuery } = useQueryRefresh();
  const listRef = useRef<FlatList>(null);

  useScrollToTop(listRef);

  const { data, isLoading, isFetchingNextPage, hasNextPage, fetchNextPage, status } = useInfiniteQuery<
    KeyPageResponse<UserBookmark<BookmarkType>>,
    AxiosError<KeyPageResponse<UserBookmark<BookmarkType>>>,
    InfiniteData<KeyPageResponse<UserBookmark<BookmarkType>>>,
    QueryKey,
    number | undefined
  >({
    queryKey: queries.bookmarks._def,
    queryFn: ({ pageParam }) => {
      return BookmarkAPI.getBookmarks({ fromKey: pageParam, size: 20 });
    },
    initialPageParam: undefined,
    getNextPageParam: lastPage => lastPage.nextKey,
  });

  useFocusEffect(
    useCallback(() => {
      if (status !== 'success') {
        return;
      }

      refreshInfiniteQuery(queries.bookmarks._def);
    }, [refreshInfiniteQuery, status]),
  );

  const bookmarks = useMemo(() => {
    return data?.pages.reduce((prev, cur) => prev.concat(cur.items), [] as UserBookmark<BookmarkType>[]) ?? [];
  }, [data?.pages]);

  const handleEndReached = () => {
    if (isFetchingNextPage || !hasNextPage) {
      return;
    }

    fetchNextPage();
  };

  const handleRefresh = async () => {
    try {
      setIsRefreshing(true);
      await refreshInfiniteQuery(['bookmarks']);
    } finally {
      setIsRefreshing(false);
    }
  };

  const handleCardPress = (bookmark: UserBookmark<BookmarkType>) => () => {
    track(LoggingEvents.PressedBookmakrItem, {
      [`${bookmark.type} id`]: bookmark.targetId,
      [`${bookmark.type} title`]: bookmark.content.data.name,
    });

    if (bookmark.type === 'area') {
      navigation.push(RouteNames.AreaDetail, { areaId: bookmark.targetId });
    } else {
      navigation.push(RouteNames.CourseDetail, { courseId: bookmark.targetId });
    }
  };

  const renderFooter = () => {
    if (!isFetchingNextPage) {
      return null;
    }

    return (
      <View style={styles.loading}>
        <Loading />
      </View>
    );
  };

  const rednerEmpty = () => {
    if (isLoading) {
      return (
        <View style={styles.loading}>
          <Loading />
        </View>
      );
    }

    return (
      <View style={styles.emptyContainer}>
        <Text style={styles.emtpyTitle}>{tr('bookmark.no.bookmark.title')}</Text>
        <Text style={styles.emtpyDesc}>{tr('bookmark.no.bookmark.message')}</Text>

        <Button
          style={styles.emptyButton}
          labelStyle={styles.emptyButtonLabel}
          onPress={() => {
            navigation.jumpTo(RouteNames.CourseStack, {} as NavigatorScreenParams<CourseStackParamList>);
          }}>
          {tr('bookmark.navigate.favorite')}
        </Button>
      </View>
    );
  };

  const renderItem = ({ item }: ListRenderItemInfo<UserBookmark<BookmarkType>>) => {
    if (item.type === 'area') {
      return <AreaCard data={item.content.data as AreaInfo} onPress={handleCardPress(item)} />;
    } else {
      return <CourseCard data={item.content.data as CourseInfo} onPress={handleCardPress(item)} />;
    }
  };

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <Text style={styles.headerTitle}>{tr('bookmark.title')}</Text>

      <FlatList
        ref={listRef}
        style={styles.listContainer}
        contentContainerStyle={styles.listContentContainer}
        data={bookmarks}
        keyExtractor={(item, index) => `${item.id}-${index}`}
        showsVerticalScrollIndicator={false}
        renderItem={renderItem}
        ListEmptyComponent={rednerEmpty}
        ItemSeparatorComponent={() => <View style={styles.separator} />}
        ListFooterComponent={renderFooter}
        onEndReached={handleEndReached}
        onEndReachedThreshold={0.3}
        refreshControl={
          <RefreshControl
            refreshing={isRefreshing}
            onRefresh={handleRefresh}
            tintColor={Colors.PRIMARY_BLUE}
            colors={[Colors.PRIMARY_BLUE]}
          />
        }
      />
    </View>
  );
};

export default BookmarkScreen;
