import type { WorkoutType } from '@constants/index';
import { WorkoutTypeName } from '@constants/index';
import type { TextProps } from 'react-native';
import { Text } from 'react-native';

interface Props extends TextProps {
  type: WorkoutType;
}

const WorkoutTypeText = ({ type, ...restProps }: Props) => {
  return <Text {...restProps}>{WorkoutTypeName[type]}</Text>;
};

export default WorkoutTypeText;
