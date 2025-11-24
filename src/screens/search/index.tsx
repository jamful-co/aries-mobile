import { track } from '@amplitude/analytics-react-native';
import type { CollectionInfo, CollectionItemInfo } from '@apis/CollectionAPI';
import type { SearchItem } from '@apis/SearchAPI';
import SearchAPI from '@apis/SearchAPI';
import Collection from '@components/Collection';
import LoggingEvents from '@constants/LoggingEvents';
import RouteNames from '@constants/RouteNames';
import useForceUpdate from '@hooks/useForceUpdate';
import type { CourseStackScreenProps } from '@navigators/types';
import RecentSearch from '@screens/search/RecentSearch';
import SearchBar from '@screens/search/SearchBar';
import SearchResult from '@screens/search/SearchResult';
import styles from '@screens/search/styles';
import type { InfiniteData } from '@tanstack/react-query';
import { useInfiniteQuery, useQueryClient } from '@tanstack/react-query';
import type { AxiosError } from 'axios';
import { useMemo, useState } from 'react';
import { View } from 'react-native';
import { KeyboardAwareScrollView } from 'react-native-keyboard-controller';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useDebouncedCallback } from 'use-debounce';

const SearchScreen = ({
  navigation,
  route: {
    params: { areaId, courseId },
  },
}: CourseStackScreenProps<RouteNames.Search>) => {
  const queryClient = useQueryClient();
  const insets = useSafeAreaInsets();
  const [keyword, setKeyworkd] = useState('');

  const forceUpdate = useForceUpdate();
  const { data, isLoading, fetchNextPage, isFetchingNextPage, hasNextPage } = useInfiniteQuery<
    PageResponse<SearchItem>,
    AxiosError<PageResponse<SearchItem>>,
    InfiniteData<PageResponse<SearchItem>>,
    string[],
    number
  >({
    enabled: keyword.length >= 1,
    queryKey: ['search', keyword],
    queryFn: ({ pageParam }) => {
      return SearchAPI.search({
        q: keyword,
        page: pageParam,
        size: 30,
      });
    },
    initialPageParam: 1,
    getNextPageParam: (lastPage, allPages) => {
      if (!lastPage.hasMore) {
        return;
      }

      return allPages.length + 1;
    },
  });

  const { searchItems, totalSize } = useMemo(() => {
    return {
      searchItems: data?.pages.reduce((prev, cur) => prev.concat(cur.items), [] as SearchItem[]) ?? [],
      totalSize: data?.pages?.[0].total ?? 0,
    };
  }, [data?.pages]);

  const collection = queryClient.getQueryData<CollectionInfo | undefined>(['collection', 'search']);
  const collectionItems = useMemo(() => {
    const result: CollectionItemInfo[] = [];
    const items = collection?.items ?? [];
    const areaItem = items.filter(i => i.content.type === 'area').find(i => i.content.data.id === areaId);
    if (areaItem) {
      result.push(areaItem);
    }
    const courseItem = items.filter(i => i.content.type === 'course').find(i => i.content.data.id === courseId);
    if (courseItem) {
      result.push(courseItem);
    }

    return result;
  }, [collection, areaId, courseId]);

  const handleChangeText = useDebouncedCallback(
    (text: string) => {
      setKeyworkd(text);
    },
    200,
    { trailing: true },
  );

  const handleCardPress = ({ content }: CollectionItemInfo) => {
    track(LoggingEvents.PressedPopularActivity, {
      [`${content.type} id`]: content.data.id,
      [`${content.type} title`]: content.data.name,
    });

    if (content.type === 'area') {
      navigation.push(RouteNames.AreaDetail, { areaId: content.data.id });
    } else {
      navigation.push(RouteNames.CourseDetail, { courseId: content.data.id });
    }
  };

  const handleBookmarkPress = () => {
    forceUpdate();
  };

  const handleEndReached = () => {
    if (isFetchingNextPage || !hasNextPage) {
      return;
    }

    fetchNextPage();
  };

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <SearchBar onChangeText={handleChangeText} />

      <View style={styles.container}>
        <KeyboardAwareScrollView
          style={styles.container}
          contentContainerStyle={styles.contentContainer}
          keyboardShouldPersistTaps={'handled'}>
          {/* 최근 검색 */}
          <RecentSearch />

          {/* 인기 활동 */}
          <Collection
            title={collection?.name ?? ''}
            items={collectionItems}
            onCardPress={handleCardPress}
            onBookmarkPress={handleBookmarkPress}
          />
        </KeyboardAwareScrollView>

        {keyword.length >= 1 && (
          <SearchResult
            keyword={keyword}
            data={searchItems}
            totalSize={totalSize}
            isLoading={isLoading}
            isFetchingNextPage={isFetchingNextPage}
            onEndReached={handleEndReached}
          />
        )}
      </View>
    </View>
  );
};

export default SearchScreen;
