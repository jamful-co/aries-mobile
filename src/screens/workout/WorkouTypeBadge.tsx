import WorkoutTypeIcon from '@components/WorkoutTypeIcon';
import Colors from '@constants/Colors';
import Fonts from '@constants/Fonts';
import type { WorkoutType } from '@constants/index';
import { WorkoutTypeName } from '@constants/index';
import { sp } from '@utils/index';
import { StyleSheet, Text, View } from 'react-native';

interface Props {
  workoutType: WorkoutType;
}

const WorkoutTypeBadge = ({ workoutType }: Props) => {
  return (
    <View style={styles.container}>
      <WorkoutTypeIcon type={workoutType} size={sp(20)} />
      <Text style={styles.text}>{WorkoutTypeName[workoutType]}</Text>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    marginLeft: sp(10),
    paddingVertical: sp(5),
    paddingLeft: sp(10),
    paddingRight: sp(12),
    backgroundColor: Colors.WHITE,
    borderRadius: sp(20),
  },

  text: {
    ...Fonts.b1B,
    color: Colors.PRIMARY_BLUE,
    marginLeft: sp(4),
  },
});

export default WorkoutTypeBadge;
