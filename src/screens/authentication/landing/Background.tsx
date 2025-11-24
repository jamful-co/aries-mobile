import React, { forwardRef, useEffect, useImperativeHandle } from 'react';
import type { ForwardRefRenderFunction, PropsWithChildren } from 'react';
import { useRef, useState } from 'react';
import { Animated, Image, StyleSheet, View, Platform } from 'react-native';

const images = [
  require('@images/landing_background_1.png'),
  require('@images/landing_background_2.png'),
  require('@images/landing_background_3.png'),
];

export interface BackgroundMethods {
  start: (resume: boolean) => void;
  stop: () => void;
}

const Background: ForwardRefRenderFunction<BackgroundMethods, PropsWithChildren> = ({ children }, ref) => {
  const [activeIndex, setActiveIndex] = useState(0);
  const [nextIndex, setNextIndex] = useState(1);
  const animationValue = useRef(new Animated.Value(0));
  const animation = useRef(
    Animated.timing(animationValue.current, {
      toValue: 2,
      duration: 3000,
      useNativeDriver: false,
    }),
  );
  const [animating, setAnimating] = useState<boolean>(true);

  useEffect(() => {
    const timerId = setTimeout(() => {
      setNextIndex((activeIndex + 1) % 3);
    }, 100);

    return () => {
      clearTimeout(timerId);
    };
  }, [activeIndex]);

  const startAnimation = (resume: boolean = false) => {
    setAnimating(true);

    if (!resume && Platform.OS === 'ios') {
      animationValue.current.setValue(0);
    }

    animation.current.start(({ finished }) => {
      if (!finished) {
        return;
      }

      if (Platform.OS === 'android') {
        animationValue.current.setValue(0);
      }

      setActiveIndex(prev => (prev + 1) % 3);
    });
  };

  const stopAnimation = () => {
    setAnimating(false);
    animation.current.stop();
  };

  useImperativeHandle(
    ref,
    () => {
      return {
        start: startAnimation,
        stop: stopAnimation,
      };
    },
    [],
  );

  const handleLoadEnd = () => {
    if (!animating) {
      return;
    }

    startAnimation();
  };

  return (
    <View style={styles.container}>
      <Image style={styles.backgroundImage} source={images[nextIndex]} />

      <Animated.Image
        style={[
          styles.backgroundImage,
          {
            transform: [
              {
                scale: animationValue.current.interpolate({
                  inputRange: [0, 2],
                  outputRange: [1, 1.1],
                  extrapolate: 'clamp',
                }),
              },
              {
                translateY: animationValue.current.interpolate({
                  inputRange: [0, 1.99, 2],
                  outputRange: [0, 0, 1000],
                  extrapolate: 'clamp',
                }),
              },
            ],
            opacity: animationValue.current.interpolate({
              inputRange: [0, 1.5, 2],
              outputRange: [1, 1, 0],
              extrapolate: 'clamp',
            }),
          },
        ]}
        source={images[activeIndex]}
        onLoadEnd={handleLoadEnd}
      />

      {children}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },

  backgroundImage: {
    position: 'absolute',
    width: '100%',
    height: '100%',
  },
});

export default forwardRef(Background);
