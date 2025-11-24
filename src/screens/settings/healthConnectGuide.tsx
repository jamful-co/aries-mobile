import Button from '@components/Button';
import Colors from '@constants/Colors';
import Fonts from '@constants/Fonts';
import { sp } from '@utils/index';
import { tr } from '@utils/intl';
import LottieView from 'lottie-react-native';
import { StyleSheet, Text, ScrollView, Linking, Platform } from 'react-native';
import { openHealthConnectSettings } from 'react-native-health-connect';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

const AppleHealthAppURL = 'x-apple-health://';

const HealthConnectGuideScreen = () => {
  const safeAreaInsets = useSafeAreaInsets();

  const handlePress = async () => {
    try {
      if (Platform.OS === 'ios') {
        Linking.openURL(AppleHealthAppURL);
        return;
      }

      openHealthConnectSettings();
    } catch {
      // TODO: Handle error
    }
  };

  return (
    <>
      <ScrollView style={styles.container}>
        <Text style={styles.title}>
          {Platform.select({
            ios: tr('health.connect.title.ios'),
            default: tr('health.connect.title.aos'),
          })}
        </Text>
        <Text style={styles.description}>
          {Platform.select({
            ios: tr('health.connect.guide.ios'),
            default: tr('health.connect.guide.aos'),
          })}
        </Text>

        <LottieView
          style={styles.guide}
          source={Platform.select({
            ios: require('@animations/apple_health_guide.json'),
            default: require('@animations/android_health_guide.json'),
          })}
          autoPlay={true}
          loop={true}
        />
      </ScrollView>

      <Button style={[styles.button, { bottom: safeAreaInsets.bottom + sp(12) }]} onPress={handlePress}>
        {tr('button.goto.health', {
          app: Platform.select({
            ios: tr('label.app.apple.health'),
            default: tr('label.app.health.connect'),
          }),
        })}
      </Button>
    </>
  );
};

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: sp(24),
  },

  title: {
    ...Fonts.h5,
    color: Colors.PRIMARY_DARK_BLUE,
  },

  description: {
    marginTop: sp(12),
    ...Fonts.b1M,
    color: Colors.PRIMARY_DARK_BLUE,
  },

  guide: {
    marginTop: sp(24),
    alignSelf: 'center',
    width: sp(280),
    height: sp(360),
    borderRadius: sp(16),
    overflow: 'hidden',
  },

  button: {
    flexGrow: 1,
    position: 'absolute',
    left: 0,
    right: 0,
    marginHorizontal: sp(24),
  },
});

export default HealthConnectGuideScreen;
