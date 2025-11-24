import React, { useEffect, useMemo, useState } from 'react';
import { Text, View, useWindowDimensions } from 'react-native';
import styles from './styles';
import type RouteNames from '@constants/RouteNames';
import type { MainStackScreenProps } from '@navigators/types';
import Touchable from '@components/Touchable';
import type { NavigationState, SceneRendererProps } from 'react-native-tab-view';
import { TabView } from 'react-native-tab-view';
import CustomTabBar, { type Route } from '@screens/workoutShare/CustomTabBar';
import TabSceneVideo from '@screens/workoutShare/TabSceneVideo';
import TabSceneImage from '@screens/workoutShare/TabSceneImage';
import Loading from '@components/Loading';
import useWorkout from '@hooks/useWorkout';
import { tr } from '@utils/intl';
import { isEmpty } from 'lodash';

const WorkoutShareScreen = ({ navigation, route }: MainStackScreenProps<RouteNames.WorkoutShare>) => {
  const layout = useWindowDimensions();

  const [index, setIndex] = useState(0);

  useEffect(() => {
    if (route.params?.canGoBack) {
      return;
    }

    navigation.setOptions({
      headerRight: () => {
        return (
          <Touchable
            onPress={() => {
              navigation.popToTop();
            }}>
            <Text style={styles.shareLaterText}>{tr('label.share.later')}</Text>
          </Touchable>
        );
      },
    });
  }, [navigation, route.params?.canGoBack]);

  const { data, isLoading, isSuccess } = useWorkout(route.params.workoutId);
  const routes = useMemo<Route[]>(() => {
    if (isLoading) {
      return [];
    }

    if (isEmpty(data?.content.routes)) {
      return [{ key: 'image', title: tr('label.image') }];
    }

    return [
      { key: 'video', title: tr('label.video') },
      { key: 'image', title: tr('label.image') },
    ];
  }, [data?.content.routes, isLoading]);

  // TODO: 에러는 나중에 별도로 처리 예정
  if (!isSuccess) {
    return (
      <View style={styles.loadingContainer}>
        <Loading />
      </View>
    );
  }

  const renderTabBar = (tabBarProps: SceneRendererProps & { navigationState: NavigationState<Route> }) => {
    if (routes.length < 2) {
      return null;
    }

    return <CustomTabBar {...tabBarProps} />;
  };

  const renderScene = ({ route: scene }: SceneRendererProps & { route: Route }) => {
    switch (scene.key) {
      case 'video':
        return <TabSceneVideo workout={data} />;

      case 'image':
        return <TabSceneImage workout={data} />;

      default:
        return null;
    }
  };

  return (
    <View style={styles.container}>
      <TabView
        navigationState={{ index, routes }}
        renderScene={renderScene}
        onIndexChange={setIndex}
        initialLayout={{ width: layout.width }}
        renderTabBar={renderTabBar}
        animationEnabled={false}
        swipeEnabled={false}
      />
    </View>
  );
};

export default WorkoutShareScreen;
