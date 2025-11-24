import Touchable from '@components/Touchable';
import Colors from '@constants/Colors';
import Fonts from '@constants/Fonts';
import CameraPlus from '@svgs/CameraPlus';
import { sp } from '@utils/index';
import type { StyleProp, ViewStyle } from 'react-native';
import { StyleSheet, Text } from 'react-native';

interface Props {
  selectionSize: number;
  style: StyleProp<ViewStyle>;
  onPress: () => void;
}

const WorkoutPhotoSelectionPlaceholder = ({ selectionSize, style, onPress }: Props) => {
  return (
    <Touchable style={[styles.container, style]} onPress={onPress}>
      <CameraPlus size={sp(28)} />
      <Text style={[styles.text, selectionSize >= 10 && styles.noMore]}>{selectionSize}/10</Text>
    </Touchable>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: Colors.COOL_GREY_10,
    borderRadius: sp(16),
    alignItems: 'center',
    justifyContent: 'center',
  },

  text: {
    ...Fonts.b3B,
    color: Colors.PRIMARY_BLUE,
  },

  noMore: {
    color: Colors.WARNING,
  },
});

export default WorkoutPhotoSelectionPlaceholder;
