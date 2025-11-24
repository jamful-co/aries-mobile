import TeleportView from '@components/TeleportView';
import Colors from '@constants/Colors';
import Fonts from '@constants/Fonts';
import Completed from '@svgs/Completed';
import { sp } from '@utils/index';
import { tr } from '@utils/intl';
import type { ForwardRefRenderFunction } from 'react';
import { forwardRef, useImperativeHandle, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Animated, { withTiming } from 'react-native-reanimated';

export interface CompletedViewMethods {
  show: (duration?: number) => void;
}

const CompletedView: ForwardRefRenderFunction<CompletedViewMethods> = (_, ref) => {
  const [isShow, setIsShow] = useState(false);

  useImperativeHandle(
    ref,
    () => {
      return {
        show: (duration: number = 1500) => {
          setIsShow(true);
          setTimeout(() => {
            setIsShow(false);
          }, duration);
        },
      };
    },
    [],
  );

  if (!isShow) {
    return;
  }

  const entering = () => {
    'worklet';
    return {
      initialValues: {
        opacity: 0,
      },
      animations: {
        opacity: withTiming(1, { duration: 200 }),
      },
    };
  };

  const exiting = () => {
    'worklet';
    return {
      initialValues: {
        opacity: 1,
      },
      animations: {
        opacity: withTiming(0, { duration: 200 }),
      },
    };
  };

  return (
    <TeleportView style={styles.container}>
      <Animated.View entering={entering} exiting={exiting} style={styles.container}>
        <View style={styles.background} />

        <View style={styles.inner}>
          <Completed size={sp(52)} />

          <Text style={styles.text}>{tr('share.save.complete')}</Text>
        </View>
      </Animated.View>
    </TeleportView>
  );
};

const styles = StyleSheet.create({
  container: {
    ...StyleSheet.absoluteFillObject,
    alignItems: 'center',
    justifyContent: 'center',
  },

  background: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: Colors.BLACK,
    opacity: 0.5,
  },

  inner: {
    backgroundColor: Colors.WHITE,
    width: sp(200),
    height: sp(164),
    padding: sp(24),
    borderRadius: sp(16),
    alignItems: 'center',
  },

  text: {
    ...Fonts.b1B,
    color: Colors.PRIMARY_DARK_BLUE,
    textAlign: 'center',
    marginTop: sp(16),
  },
});

export default forwardRef(CompletedView);
