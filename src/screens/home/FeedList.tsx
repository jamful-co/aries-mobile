import type { HomeFeedItem } from '@apis/WorkoutAPI';
import WorkoutAPI from '@apis/WorkoutAPI';
import Loading from '@components/Loading';
import useQueryRefresh from '@hooks/useQueryRefresh';
import { deviceConfigState } from '@recoils/deviceConfig.recoil';
import WorkoutSummaryCard from '@screens/home/WorkoutSummaryCard';
import styles from '@screens/home/styles';
import { useQueryClient, type InfiniteData, type QueryKey, useInfiniteQuery, useQuery } from '@tanstack/react-query';
import type { AxiosError } from 'axios';
import React, { useEffect, useMemo, useRef, useState } from 'react';
import type { ListRenderItemInfo } from 'react-native';
import { FlatList, View, RefreshControl } from 'react-native';
import { useRecoilValue } from 'recoil';
import HomeBanners from './HomeBanners';
import DeviceAPI from '@apis/DeviceAPI';
import { UserDeviceType } from '@constants/index';
import Colors from '@constants/Colors';
import WorkoutStartBanner from '@screens/home/WorkoutStartBanner';
import { useScrollToTop } from '@react-navigation/native';
import type { DeviceConnectPopupMethods } from '@screens/home/DeviceConnectPopup';
import DeviceConnectPopup from '@screens/home/DeviceConnectPopup';
import DeviceConnectBanner from '@screens/home/DeviceConnectBanner';

const FeedList = () => {
  const queryClient = useQueryClient();
  const { refreshInfiniteQuery } = useQueryRefresh();
  const [isRefreshing, setIsRefreshing] = useState<boolean>(false);
  const deviceConfig = useRecoilValue(deviceConfigState);
  const listRef = useRef<FlatList>(null);
  const popupRef = useRef<DeviceConnectPopupMethods>(null);

  useScrollToTop(listRef);

  const { data, isFetchingNextPage, isLoading, fetchNextPage, hasNextPage } = useInfiniteQuery<
    KeyPageResponse<HomeFeedItem>,
    AxiosError<KeyPageResponse<HomeFeedItem>>,
    InfiniteData<KeyPageResponse<HomeFeedItem>>,
    QueryKey,
    number | undefined
  >({
    queryKey: ['home-feed'],
    queryFn: ({ pageParam }) => WorkoutAPI.getHomeFeed({ fromKey: pageParam, size: 5 }),
    initialPageParam: undefined,
    getNextPageParam: lastPage => lastPage.nextKey,
  });

  const {
    data: devices,
    status,
    isSuccess,
  } = useQuery({
    queryKey: ['connected-devices'],
    queryFn: DeviceAPI.getConnectedDevices,
  });

  useEffect(() => {
    if (!deviceConfig.showDeviceConnectPopup) {
      return;
    }

    if (!isSuccess) {
      return;
    }

    if (devices?.find(d => d.type === UserDeviceType.Garmin)) {
      return;
    }

    popupRef.current?.show();
  }, [deviceConfig, deviceConfig.showDeviceConnectPopup, devices, isSuccess]);

  const feedItems = useMemo(() => {
    return data?.pages.reduce((prev, cur) => prev.concat(cur.items), [] as HomeFeedItem[]) ?? [];
  }, [data?.pages]);

  const renderDeviceConnectBanner = () => {
    if (deviceConfig.showDeviceConnectPopup) {
      return null;
    }

    if (!deviceConfig.showDeviceConnectBanner) {
      return null;
    }

    if (status === 'pending') {
      return null;
    }

    if (devices?.find(d => d.type === UserDeviceType.Garmin)) {
      return null;
    }

    return <DeviceConnectBanner />;
  };

  const renderHeader = () => {
    return (
      <View>
        {renderDeviceConnectBanner()}
        <HomeBanners isCompact={feedItems.length !== 0} isReady={!isLoading} />
        {feedItems.length > 0 ? renderSeparator() : null}
      </View>
    );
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

  const renderEmpty = () => {
    if (isLoading) {
      return (
        <View style={styles.listLoadingContainer}>
          <Loading />
        </View>
      );
    }

    return <WorkoutStartBanner />;
  };

  const renderSeparator = () => <View style={styles.separator} />;

  const renderFeedItem = ({ item }: ListRenderItemInfo<HomeFeedItem>) => {
    // 현재는 item.type이 workout만 있음
    return <WorkoutSummaryCard workout={item.data} writer={item.writer} />;
  };

  const handleEndReached = () => {
    if (isFetchingNextPage || !hasNextPage) {
      return;
    }

    fetchNextPage();
  };

  const handleRefresh = async () => {
    try {
      setIsRefreshing(true);
      queryClient.invalidateQueries({
        queryKey: ['processing-workout-jobs'],
      });
      await refreshInfiniteQuery(['home-feed']);
    } finally {
      setIsRefreshing(false);
    }
  };

  return (
    <>
      <FlatList
        ref={listRef}
        data={feedItems}
        style={styles.listContainer}
        contentContainerStyle={styles.listContentContainer}
        keyExtractor={(item, index) => `${item.data.id}-${index}`}
        renderItem={renderFeedItem}
        showsVerticalScrollIndicator={false}
        ItemSeparatorComponent={renderSeparator}
        ListHeaderComponent={renderHeader}
        ListFooterComponent={renderFooter}
        ListEmptyComponent={renderEmpty}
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

      <DeviceConnectPopup ref={popupRef} />
    </>
  );
};

export default FeedList;
