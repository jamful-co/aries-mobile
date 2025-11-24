import Colors from '@constants/Colors';
import { useCardAnimation } from '@react-navigation/stack';
import { sp } from '@utils/index';
import type { PropsWithChildren } from 'react';
import { Animated, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

const ContainerView = (props: PropsWithChildren) => {
  const { current, layouts, inverted } = useCardAnimation();
  const insets = useSafeAreaInsets();
  const offsetY = insets.top + sp(14);

  return (
    <View style={styles.container}>
      <Animated.View
        style={[
          styles.scrim,
          {
            opacity: current.progress.interpolate({
              inputRange: [0, 1],
              outputRange: [0, 0.2],
              extrapolate: 'clamp',
            }),
          },
        ]}
      />

      <Animated.View
        style={{
          flex: 1,
          marginTop: offsetY,
          backgroundColor: Colors.WHITE,

          transform: [
            {
              translateY: Animated.multiply(
                current.progress.interpolate({
                  inputRange: [0, 1],
                  outputRange: [layouts.screen.height, 0],
                  extrapolate: 'clamp',
                }),
                inverted,
              ),
            },
          ],
        }}>
        {props.children}
      </Animated.View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },

  scrim: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: Colors.BLACK,
  },
});

export default ContainerView;
