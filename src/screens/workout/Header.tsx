import Touchable from '@components/Touchable';
import Colors from '@constants/Colors';
import type RouteNames from '@constants/RouteNames';
import type { MainStackScreenProps } from '@navigators/types';
import { useNavigation } from '@react-navigation/native';
import WorkoutTypeBadge from '@screens/workout/WorkouTypeBadge';
import ChevronDown from '@svgs/ChevronDown';
import { sp } from '@utils/index';
import { StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import type WorkoutModel from 'src/model/Workout';

interface Props {
  workout: WorkoutModel | null;
}

const Header = ({ workout }: Props) => {
  const navigation = useNavigation<MainStackScreenProps<RouteNames.Workout>['navigation']>();
  const insets = useSafeAreaInsets();

  return (
    <View
      style={[
        styles.topLeftContainer,
        {
          top: insets.top + sp(10),
        },
      ]}>
      {/* 닫기 버튼 */}
      <Touchable style={styles.closeButton} onPress={navigation.goBack}>
        <ChevronDown color={Colors.BLACK} size={sp(16)} />
      </Touchable>

      {/* 운동 타입 배지 */}
      {!!workout && <WorkoutTypeBadge workoutType={workout.type} />}
    </View>
  );
};

const styles = StyleSheet.create({
  topLeftContainer: {
    flexDirection: 'row',
    position: 'absolute',
    left: sp(14),
  },

  closeButton: {
    width: sp(34),
    height: sp(34),
    backgroundColor: Colors.WHITE,
    borderRadius: sp(100),
    alignItems: 'center',
    justifyContent: 'center',
  },
});

export default Header;
