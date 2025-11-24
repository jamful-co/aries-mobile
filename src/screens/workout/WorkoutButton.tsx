import Touchable from '@components/Touchable';
import Colors from '@constants/Colors';
import Fonts from '@constants/Fonts';
import { sp } from '@utils/index';
import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import WorkoutTypeIcon from '@components/WorkoutTypeIcon';
import type { WorkoutType } from '@constants/index';
import { WorkoutTypeName } from '@constants/index';

interface Props {
  type: WorkoutType;
  selected: boolean;
  onPress: () => void;
}

const WorkoutButton = ({ type, selected, onPress }: Props): JSX.Element => {
  return (
    <View style={styles.container}>
      <Touchable
        style={[
          styles.button,
          {
            backgroundColor: selected ? '#2969FF' : '#E9F0FF',
          },
        ]}
        activeOpacity={1.0}
        onPress={onPress}>
        <WorkoutTypeIcon type={type} color={selected ? Colors.WHITE : Colors.PRIMARY_BLUE} size={32} />
      </Touchable>

      <Text style={[styles.text, { color: selected ? Colors.PRIMARY_BLUE : Colors.COOL_GREY_80 }]}>
        {WorkoutTypeName[type]}
      </Text>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
  },

  button: {
    width: sp(60),
    height: sp(60),
    borderRadius: sp(32),
    alignItems: 'center',
    justifyContent: 'center',
  },

  text: {
    ...Fonts.b2M,
    marginTop: sp(5),
  },
});

export default WorkoutButton;
