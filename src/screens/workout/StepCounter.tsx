import Touchable from '@components/Touchable';
import Colors from '@constants/Colors';
import Fonts from '@constants/Fonts';
import ChevronLeft from '@svgs/ChevronLeft';
import ChevronRight from '@svgs/ChevronRight';
import { sp } from '@utils/index';
import { tr } from '@utils/intl';
import { useMemo } from 'react';
import { StyleSheet, Text, View } from 'react-native';

interface Stepper {
  type: 'distance' | 'time' | 'none';
  value?: number;
  onValueChanged: (type: 'distance' | 'time', value: number) => void;
}

const StepCounter = ({ type, value, onValueChanged }: Stepper) => {
  const [min, max, step, unit] = useMemo(() => {
    return type === 'distance' ? [1, 999, 1, 'km'] : [20, 980, 20, tr('time.minute')];
  }, [type]);

  const curValue = value ?? min;
  const disabled = type === 'none';

  const decreaseStep = () => {
    if (type === 'none') {
      return;
    }

    const newValue = Math.round(Math.max(min, curValue - step) * 100) / 100;
    onValueChanged(type, newValue);
  };
  const increaseStep = () => {
    if (type === 'none') {
      return;
    }

    const newValue = Math.round(Math.min(max, curValue + step) * 100) / 100;
    onValueChanged(type, newValue);
  };

  return (
    <View style={styles.container}>
      <Touchable waitTime={10} disabled={disabled} style={styles.button} onPress={decreaseStep}>
        <ChevronLeft color={disabled ? Colors.COOL_GREY_50 : Colors.PRIMARY_BLUE} />
      </Touchable>

      <View style={styles.step}>
        {type === 'none' ? (
          <Text style={styles.stepTextWithoutGoal}>{tr('label.free.workout')}</Text>
        ) : (
          <Text style={styles.stepText}>{`${curValue} ${unit}`}</Text>
        )}
      </View>

      <Touchable waitTime={10} disabled={disabled} style={styles.button} onPress={increaseStep}>
        <ChevronRight color={disabled ? Colors.COOL_GREY_50 : Colors.PRIMARY_BLUE} />
      </Touchable>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
  },

  list: {
    flex: 1,
  },

  step: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },

  stepText: {
    ...Fonts.h5,
    color: Colors.PRIMARY_DARK_BLUE,
    textAlign: 'center',
  },

  stepTextWithoutGoal: {
    ...Fonts.h4,
    color: Colors.PRIMARY_DARK_BLUE,
    textAlign: 'center',
  },

  button: {
    width: sp(42),
    height: sp(42),
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.COOL_GREY_20,
    borderRadius: sp(21),
  },
});

export default StepCounter;
