import Colors from '@constants/Colors';
import Fonts from '@constants/Fonts';
import { sp } from '@utils/index';
import { StyleSheet, Text, View } from 'react-native';
import LottieView from 'lottie-react-native';
import hikeAnimation from '@animations/hiking_white.json';

const LoadingCover = () => {
  return (
    <View style={styles.container}>
      <View style={styles.background} />

      <View style={styles.inner}>
        <View style={styles.icon}>
          <LottieView key={'loading-hike'} style={styles.icon} source={hikeAnimation} loop={true} autoPlay={true} />
        </View>
        <Text style={styles.text}>코스 미리보기를 불러오고 있습니다.</Text>
        <Text style={styles.subText}>잠시만 기다려 주세요...</Text>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    ...StyleSheet.absoluteFillObject,
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 999,
  },

  background: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: Colors.PRIMARY_DARK_BLUE,
    opacity: 0.55,
  },

  inner: {
    alignItems: 'center',
  },

  icon: {
    width: sp(46),
    height: sp(46),
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },

  text: {
    ...Fonts.h7,
    color: Colors.WHITE,
    textAlign: 'center',
    marginTop: sp(16),
  },

  subText: {
    ...Fonts.b1R,
    color: Colors.WHITE,
    marginTop: sp(6),
    marginBottom: sp(26),
  },

  percent: {
    ...Fonts.b2B,
    color: Colors.PRIMARY_BLUE,
    marginTop: sp(6),
  },
});

export default LoadingCover;
