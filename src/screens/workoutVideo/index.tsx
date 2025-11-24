import Colors from '@constants/Colors';
import type RouteNames from '@constants/RouteNames';
import type { MainStackScreenProps } from '@navigators/types';
import { useEffect, useRef, useState } from 'react';
import { StatusBar, StyleSheet, View, useWindowDimensions } from 'react-native';
import type { VideoRef } from 'react-native-video';
import VideoPlayer from 'react-native-media-console';
import { useAnimations } from '@react-native-media-console/reanimated';
import Animated, {
  Extrapolate,
  interpolate,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

const WorkoutVideoScreen = ({ navigation, route }: MainStackScreenProps<RouteNames.WorkoutVideo>) => {
  const insets = useSafeAreaInsets();
  const videoRef = useRef<VideoRef>(null);

  const [isFullScreen, setIsFullScreen] = useState(false);
  const { width, height } = useWindowDimensions();

  const rotation = useSharedValue(0);

  useEffect(() => {
    rotation.value = withTiming(isFullScreen ? 1 : 0, {
      duration: 200,
    });
  }, [isFullScreen, rotation]);

  const style = useAnimatedStyle(() => {
    return {
      ...(isFullScreen
        ? {
            width: height,
            height: width,
            paddingHorizontal: insets.top,
          }
        : {
            width: '100%',
            height: '100%',
            paddingHorizontal: 0,
          }),
      transform: [
        {
          rotate: interpolate(rotation.value, [0, 1], [0, 90], Extrapolate.CLAMP) + 'deg',
        },
      ],
    };
  }, [isFullScreen]);

  return (
    <View style={styles.container}>
      <StatusBar backgroundColor={Colors.BLACK} />
      <Animated.View style={style}>
        <VideoPlayer
          navigator={navigation}
          videoRef={videoRef}
          useAnimations={useAnimations}
          source={{ uri: route.params.videoUrl }}
          isFullscreen={isFullScreen}
          onEnterFullscreen={() => {
            setIsFullScreen(true);
          }}
          onExitFullscreen={() => {
            setIsFullScreen(false);
          }}
          pan={{
            horizontal: !isFullScreen,
            inverted: false,
          }}
          repeat={false}
          rewindTime={10}
          disableVolume={true}
          disableFullscreen={!route.params.horizontal}
          showOnEnd={true}
        />
      </Animated.View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.BLACK,
  },
});

export default WorkoutVideoScreen;
