import { sp } from '@utils/index';
import type { PropsWithChildren } from 'react';
import { useEffect, useRef, useState } from 'react';
import type { LayoutChangeEvent, LayoutRectangle } from 'react-native';
import { StyleSheet, View, useWindowDimensions } from 'react-native';

interface TooltipProps extends PropsWithChildren {
  /**
   * Tooltip position
   */
  placement: 'top' | 'bottom';
  /**
   * Alignment
   */
  align?: 'left' | 'right';
  /**
   * Render function to be displayed inside tooltip
   */
  renderItem: () => JSX.Element | null;
  /**
   * Should tooltip to be displayed or not
   */
  visible?: boolean;
}

type Position = {
  left?: number;
  right?: number;
  top?: number;
  bottom?: number;
};

type ChildrenMeasurement = {
  width: number;
  height: number;
  pageX: number;
  pageY: number;
};

type TooltipLayout = LayoutRectangle;

export type Measurement = {
  children?: ChildrenMeasurement;
  tooltip?: TooltipLayout;
  measured: boolean;
};

const Tooltip: React.FC<TooltipProps> = ({
  placement = 'bottom',
  align = 'center',
  visible = true,
  renderItem,
  children,
}) => {
  const dimensions = useWindowDimensions();
  const childrenWrapperRef = useRef<View>(null);

  const [measurement, setMeasurement] = useState<Measurement>({
    measured: false,
  });

  useEffect(() => {
    if (!visible) {
      setMeasurement({
        measured: false,
      });
    }
  }, [visible]);

  const getTooltipPosition = (): Position => {
    if (!measurement.measured) {
      return {};
    }

    if (!measurement.children || !measurement.tooltip) {
      return {};
    }

    switch (placement) {
      case 'bottom':
        return {
          // left:
          //   viewportWidth > tooltipLayout.width
          //     ? (viewportWidth - tooltipLayout.width) / 2
          //     : -(tooltipLayout.width - viewportWidth) / 2,
          // top: viewportHeight,
          // ...tooltipLayout,
        };

      case 'top':
        const result = {
          left:
            align === 'left'
              ? -measurement.children?.pageX
              : -measurement.children.pageX + (dimensions.width - measurement.tooltip.width),
          top: -measurement.tooltip.height - sp(10),
        };

        return result;

      default:
        return {};
    }
  };

  const handleOnLayout = ({ nativeEvent: { layout } }: LayoutChangeEvent): void => {
    childrenWrapperRef.current?.measure((_x, _y, width, height, pageX, pageY) => {
      setMeasurement({
        children: { pageX, pageY, height, width },
        tooltip: { ...layout },
        measured: true,
      });
    });
  };

  return (
    <View ref={childrenWrapperRef} collapsable={false}>
      {visible && (
        <View
          onLayout={handleOnLayout}
          collapsable={false}
          style={{
            position: 'absolute',
            ...getTooltipPosition(),
            ...(measurement.measured ? styles.visible : styles.hidden),
          }}>
          {renderItem()}
        </View>
      )}

      {children}
    </View>
  );
};

const styles = StyleSheet.create({
  visible: {
    opacity: 1,
  },

  hidden: {
    opacity: 0,
  },
});

export default Tooltip;
