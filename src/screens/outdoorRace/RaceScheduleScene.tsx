import type { RaceSchedule } from '@apis/RaceAPI';
import RaceAPI from '@apis/RaceAPI';
import Loading from '@components/Loading';
import Touchable from '@components/Touchable';
import Colors from '@constants/Colors';
import Fonts from '@constants/Fonts';
import type { Route } from '@screens/outdoorRace/CustomTabBar';
import type { OptionSheetMethods } from '@screens/outdoorRace/OptionSheet';
import OptionSheet from '@screens/outdoorRace/OptionSheet';
import RaceCard from '@screens/outdoorRace/RaceCard';
import ChevronDown from '@svgs/ChevronDown';
import { useInfiniteQuery } from '@tanstack/react-query';
import { sp } from '@utils/index';
import { tr } from '@utils/intl';
import { useMemo, useRef } from 'react';
import { FlatList, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import type { SceneRendererProps } from 'react-native-tab-view';

export type SceneProps = {
  route: Route;
  order: OutdoorRaceScheduleOrder;
  setOrder: (order: OutdoorRaceScheduleOrder) => void;
} & Omit<SceneRendererProps, 'layout'>;

const RaceScheduleScene = ({ route, order, setOrder }: SceneProps) => {
  const insets = useSafeAreaInsets();

  const sheetRef = useRef<OptionSheetMethods>(null);

  const { isLoading, data, hasNextPage, fetchNextPage, isFetchingNextPage } = useInfiniteQuery({
    queryKey: ['race-schedules', route.raceType, order],
    queryFn: ({ pageParam }) => {
      return RaceAPI.getRaceSchedules({
        type: route.raceType,
        order,
        page: pageParam,
        size: 4,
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

  const schedules = useMemo(() => {
    return data?.pages.reduce((prev, cur) => prev.concat(cur.items), [] as RaceSchedule[]) ?? [];
  }, [data?.pages]);

  const handleFilterPress = () => {
    sheetRef.current?.open();
  };

  const handleEndReached = () => {
    if (isFetchingNextPage || !hasNextPage) {
      return;
    }

    fetchNextPage();
  };

  const renderSeparator = () => <View style={styles.separator} />;

  const renderFooter = () => {
    if (!isFetchingNextPage) {
      return null;
    }

    return (
      <View style={styles.loading}>
        <Loading size={sp(36)} thickness={sp(4)} gradation={true} />
      </View>
    );
  };

  const renderEmpty = () => {
    if (isLoading) {
      return (
        <View style={styles.listLoadingContainer}>
          <Loading thickness={sp(4)} gradation={true} />
        </View>
      );
    }

    return (
      <View style={styles.listLoadingContainer}>
        <Text style={styles.emptyListText}>{tr('outdoor.no.schedule')}</Text>
      </View>
    );
  };

  return (
    <>
      <View style={styles.container}>
        {/* 헤더 */}
        <View style={styles.header}>
          <Text style={{ ...Fonts.h7, color: Colors.PRIMARY_DARK_BLUE }}>
            {tr('outdoor.race.title', { workoutType: route.title })}
          </Text>

          <Touchable style={styles.filterButton} onPress={handleFilterPress}>
            <Text style={styles.filterText}>
              {order === 'start' ? tr('outdoor.filter.start') : tr('outdoor.filter.registration')}
            </Text>
            <ChevronDown size={sp(16)} color={Colors.PRIMARY_BLUE} />
          </Touchable>
        </View>

        {/* 대회 일정 목록 */}
        <FlatList
          style={styles.list}
          contentContainerStyle={[styles.listContentContainer, { paddingBottom: insets.bottom + sp(80) }]}
          keyExtractor={(item, index) => `${item.id}-${index}`}
          data={schedules}
          renderItem={({ item }) => <RaceCard schedule={item} raceType={route.raceType} />}
          ItemSeparatorComponent={renderSeparator}
          showsVerticalScrollIndicator={false}
          ListEmptyComponent={renderEmpty}
          ListFooterComponent={renderFooter}
          onEndReached={handleEndReached}
          onEndReachedThreshold={0.3}
        />
      </View>

      <OptionSheet ref={sheetRef} order={order} setOrder={setOrder} />
    </>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },

  listLoadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },

  loading: {
    width: '100%',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: sp(20),
  },

  header: {
    flexDirection: 'row',
    paddingHorizontal: sp(20),
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: sp(14),
    paddingBottom: sp(16),
  },

  list: {
    flex: 1,
  },

  listContentContainer: {
    flexGrow: 1,
    paddingHorizontal: sp(20),
  },

  separator: {
    height: sp(30),
  },

  filterButton: {
    flexDirection: 'row',
  },

  filterText: {
    ...Fonts.b2B,
    color: Colors.COOL_GREY_80,
    marginRight: sp(4),
  },

  emptyListText: {
    ...Fonts.b1B,
    color: Colors.PRIMARY_DARK_BLUE,
  },
});

export default RaceScheduleScene;
