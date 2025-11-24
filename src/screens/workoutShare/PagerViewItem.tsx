import Colors from '@constants/Colors';
import OverlayTypeA from '@screens/workoutShare/Overlay/OverlayTypeA';
import OverlayTypeB from '@screens/workoutShare/Overlay/OverlayTypeB';
import OverlayTypeC from '@screens/workoutShare/Overlay/OverlayTypeC';
import OverlayTypeD from '@screens/workoutShare/Overlay/OverlayTypeD';
import OverlayTypeE from '@screens/workoutShare/Overlay/OverlayTypeE';
import WorkoutImage from '@screens/workoutShare/WorkoutImage';
import type { WorkoutContent } from '@services/WorkoutService';
import { sp } from '@utils/index';
import type { ForwardRefRenderFunction } from 'react';
import { forwardRef } from 'react';
import type { ImageSourcePropType, StyleProp, ViewStyle } from 'react-native';
import { StyleSheet, View } from 'react-native';

export interface PagerItem {
  overlayType: 'A' | 'B' | 'C' | 'D' | 'E';
  source: ImageSourcePropType;
}

export interface PagerItemProps {
  style?: StyleProp<ViewStyle>;
  item: PagerItem;
  workout: WorkoutContent;
}

const PagerViewItem: ForwardRefRenderFunction<View, PagerItemProps> = (
  { style, item, workout }: PagerItemProps,
  ref,
) => {
  const { source, overlayType } = item;

  const renderOverlay = () => {
    switch (overlayType) {
      case 'A':
        return <OverlayTypeA workout={workout} />;

      case 'B':
        return <OverlayTypeB workout={workout} />;

      case 'C':
        return <OverlayTypeC workout={workout} />;

      case 'D':
        return <OverlayTypeD workout={workout} />;

      case 'E':
        return <OverlayTypeE workout={workout} />;

      default:
        return null;
    }
  };

  return (
    <View ref={ref} style={[styles.pagerItem, style]}>
      <WorkoutImage style={styles.image} source={source} isMapImage={overlayType === 'A' || overlayType === 'B'} />

      {/* Overlay */}
      {renderOverlay()}
    </View>
  );
};

const styles = StyleSheet.create({
  pagerItem: {
    aspectRatio: 0.908,
    borderRadius: sp(24),
    overflow: 'hidden',
  },

  image: {
    flex: 1,
    backgroundColor: Colors.COOL_GREY_10,
    alignItems: 'center',
    justifyContent: 'center',
  },
});

export default forwardRef(PagerViewItem);
