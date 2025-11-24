import RouteNames from '@constants/RouteNames';
import styles from '@screens/gridGallery/styles';
import type { ListRenderItemInfo, StyleProp, ViewStyle } from 'react-native';
import { FlatList, Platform, StatusBar, View, useWindowDimensions } from 'react-native';
import type { MainStackScreenProps } from '@navigators/types';
import { useMemo } from 'react';
import type { InfiniteData, QueryKey } from '@tanstack/react-query';
import { useInfiniteQuery } from '@tanstack/react-query';
import type { AreaPhoto } from '@apis/AreaAPI';
import AreaAPI from '@apis/AreaAPI';
import type { CoursePhoto } from '@apis/CourseAPI';
import CourseAPI from '@apis/CourseAPI';
import type { AxiosError } from 'axios';
import { sp } from '@utils/index';
import Header from '@screens/gridGallery/Header';
import Loading from '@components/Loading';
import Touchable from '@components/Touchable';
import ImageView from '@screens/courseDetail/ImageView';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

const GridGalleryScreen = ({ route, navigation }: MainStackScreenProps<RouteNames.GridGallery>) => {
  const insets = useSafeAreaInsets();
  const dimensions = useWindowDimensions();

  const { data, isFetchingNextPage, isLoading, fetchNextPage, hasNextPage } = useInfiniteQuery<
    KeyPageResponse<AreaPhoto | CoursePhoto>,
    AxiosError<KeyPageResponse<AreaPhoto | CoursePhoto>>,
    InfiniteData<KeyPageResponse<AreaPhoto | CoursePhoto>>,
    QueryKey,
    number | undefined
  >({
    queryKey: [route.params.type, route.params.id, 'gallery'],
    queryFn: ({ pageParam }) => {
      if (route.params.type === 'area') {
        return AreaAPI.getAreaPhotos({ areaId: route.params.id, fromKey: pageParam, size: 40 });
      } else {
        return CourseAPI.getCoursePhotos({ courseId: route.params.id, fromKey: pageParam, size: 40 });
      }
    },
    initialPageParam: undefined,
    getNextPageParam: lastPage => lastPage.nextKey,
  });

  const photoUrls = useMemo(() => {
    return (data?.pages.reduce((prev, cur) => prev.concat(cur.items), [] as (AreaPhoto | CoursePhoto)[]) ?? []).map(
      p => p.imageUrl,
    );
  }, [data?.pages]);

  const handleEndReached = () => {
    if (isFetchingNextPage || !hasNextPage) {
      return;
    }

    fetchNextPage();
  };

  const renderItem = ({ item, index }: ListRenderItemInfo<string>) => {
    const gap = sp(5);
    const itemSize = (dimensions.width - gap * 3) / 4;

    const resizeOptions: ImageResizeOptions = {
      fit: 'contain',
      width: 360,
    };

    const layoutStyle: StyleProp<ViewStyle> = {
      width: itemSize,
      height: itemSize,
      marginRight: index % 4 < 3 ? gap : 0,
      marginBottom: gap,
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: 'rgba(255, 255, 2555, 0.1)',
    };

    return (
      <Touchable
        onPress={() => {
          navigation.navigate(RouteNames.CarouselGallery, { initialIndex: index, photoUrls });
        }}>
        <ImageView
          style={layoutStyle}
          imageUrl={item}
          options={resizeOptions}
          placeholderIcon="camera"
          placeholderIconSize={sp(28)}
          placeholderIconTheme="dark"
        />
      </Touchable>
    );
  };

  const renderEmpty = () => {
    if (isLoading) {
      return (
        <View style={styles.loading}>
          <Loading />
        </View>
      );
    }

    return null;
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

  return (
    <View style={styles.container}>
      {Platform.OS === 'ios' && <StatusBar barStyle="light-content" />}

      <Header />

      <FlatList
        style={styles.container}
        contentContainerStyle={[styles.listContainer, { paddingBottom: insets.bottom + sp(30) }]}
        keyExtractor={(url, index) => `${url}-${index}`}
        data={photoUrls}
        numColumns={4}
        renderItem={renderItem}
        ListFooterComponent={renderFooter}
        ListEmptyComponent={renderEmpty}
        onEndReached={handleEndReached}
        showsVerticalScrollIndicator={false}
      />
    </View>
  );
};

export default GridGalleryScreen;
