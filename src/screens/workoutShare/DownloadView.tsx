import Loading from '@components/Loading';
import TeleportView from '@components/TeleportView';
import Colors from '@constants/Colors';
import Fonts from '@constants/Fonts';
import { sp } from '@utils/index';
import { tr } from '@utils/intl';
import { StyleSheet, Text, View } from 'react-native';
import Animated, { withTiming } from 'react-native-reanimated';

interface Props {
  progress: number;
}

const DownloadView = ({ progress }: Props) => {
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
          <Loading size={sp(52)} thickness={sp(4)} gradation={true} />

          <Text style={styles.text}>{tr('label.downloading')}</Text>
          <Text style={styles.percent}>{`${(progress * 100).toFixed(0)} %`}</Text>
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

  percent: {
    ...Fonts.b2B,
    color: Colors.PRIMARY_BLUE,
    marginTop: sp(6),
  },
});

export default DownloadView;
