import type { MainStackParamList, MainStackScreenProps } from '@navigators/types';
import { useNavigation, useRoute } from '@react-navigation/native';
import { useMemo } from 'react';

const usePreviousRoute = <T extends keyof MainStackParamList>() => {
  const navigation = useNavigation<MainStackScreenProps<T>['navigation']>();
  const route = useRoute<MainStackScreenProps<T>['route']>();

  return useMemo(() => {
    const { routes } = navigation.getState();
    return routes[routes.findIndex(r => r.key === route.key) - 1];
  }, [navigation, route.key]);
};

export default usePreviousRoute;
