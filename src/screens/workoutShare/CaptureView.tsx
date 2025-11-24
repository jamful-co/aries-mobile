import Colors from '@constants/Colors';
import Fonts from '@constants/Fonts';
import { WorkoutTypeName } from '@constants/index';
import type { PagerItem } from '@screens/workoutShare/PagerViewItem';
import PagerViewItem from '@screens/workoutShare/PagerViewItem';
import type { WorkoutContent } from '@services/WorkoutService';
import { sp } from '@utils/index';
import { tr } from '@utils/intl';
import dayjs from 'dayjs';
import type { ForwardRefRenderFunction, RefObject } from 'react';
import { forwardRef, useImperativeHandle, useRef, useState } from 'react';
import { StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import LinearGradient from 'react-native-linear-gradient';

interface CaptureViewProps {
  item: PagerItem;
  workout: WorkoutContent;
}

export interface CaptureViewMethods {
  getBackgroundRef: () => RefObject<LinearGradient>;
  getStickerRef: () => RefObject<View>;
}

const CaptureView: ForwardRefRenderFunction<CaptureViewMethods, CaptureViewProps> = ({ item, workout }, ref) => {
  const backgroundRef = useRef<LinearGradient>(null);
  const stickerRef = useRef<View>(null);

  const layout = useWindowDimensions();
  const [textOffset, setTextOffset] = useState(0);

  useImperativeHandle(
    ref,
    () => {
      return {
        getBackgroundRef: () => backgroundRef,
        getStickerRef: () => stickerRef,
      };
    },
    [],
  );

  return (
    <LinearGradient
      ref={backgroundRef}
      style={[
        styles.container,
        {
          top: layout.height,
          width: layout.width,
          height: layout.height,
        },
      ]}
      colors={['rgba(41, 105, 255, 1)', 'rgba(45, 212, 191, 1)']}>
      <View>
        <View
          onLayout={({ nativeEvent }) => {
            setTextOffset(nativeEvent.layout.height);
          }}
          style={[styles.textContainer, { top: -textOffset }]}>
          <Text style={styles.workoutDateText}>{dayjs(workout.startDate).format('YYYY.MM.DD')}</Text>

          <Text style={styles.title}>
            {tr('share.workout.complete', { workoutType: WorkoutTypeName[workout.type] })}
          </Text>
        </View>

        <PagerViewItem
          ref={stickerRef}
          workout={workout}
          item={item}
          style={{
            aspectRatio: 1,
            width: layout.width - sp(24) * 2,
            borderRadius: 0,
          }}
        />
      </View>
    </LinearGradient>
  );
};

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    left: 0,
    right: 0,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.WHITE,
  },

  textContainer: {
    position: 'absolute',
    left: 0,
    right: 0,
    paddingBottom: sp(30),
  },

  workoutDateText: {
    ...Fonts.b3B,
    color: Colors.WHITE,
    textAlign: 'center',
  },

  title: {
    ...Fonts.h6,
    color: Colors.WHITE,
    textAlign: 'center',
  },
});

export default forwardRef(CaptureView);
