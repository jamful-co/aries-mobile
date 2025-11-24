import RouteNames from '@constants/RouteNames';
import { BackHandler, View } from 'react-native';
import type { MainStackScreenProps } from '@navigators/types';
import styles from './styles';
import Content from '@screens/workoutSummary/Content';
import Loading from '@components/Loading';
import Button from '@components/Button';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useFocusEffect } from '@react-navigation/native';
import { useCallback } from 'react';
import useWorkout from '@hooks/useWorkout';
import { tr } from '@utils/intl';

const SummaryScreen = ({ navigation, route }: MainStackScreenProps<RouteNames.Summary>): JSX.Element => {
  const { data, isSuccess } = useWorkout(route.params.workoutId);

  useFocusEffect(
    useCallback(() => {
      const subscription = BackHandler.addEventListener('hardwareBackPress', () => true);
      return () => subscription.remove();
    }, []),
  );

  // TODO: 에러는 나중에 별도로 처리 예정
  if (!isSuccess) {
    return (
      <View style={styles.loadingContainer}>
        <Loading />
      </View>
    );
  }

  const handleConfirmPress = () => {
    navigation.navigate(RouteNames.WorkoutEdit, { workoutId: data.id });
  };

  return (
    <SafeAreaView style={styles.container}>
      <Content workout={data} />

      <Button style={styles.shareButton} onPress={handleConfirmPress}>
        {tr('button.ok')}
      </Button>
    </SafeAreaView>
  );
};

export default SummaryScreen;
