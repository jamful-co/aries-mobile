import Button from '@components/Button';
import Colors from '@constants/Colors';
import Fonts from '@constants/Fonts';
import { sp } from '@utils/index';
import { tr } from '@utils/intl';
import React from 'react';
import { Image, Platform, StyleSheet, View } from 'react-native';
import ParsedText from 'react-native-parsed-text';

interface Props {
  onConnectPress: () => void;
}

const Disconnected = ({ onConnectPress }: Props): JSX.Element => {
  const appName = Platform.select({
    ios: tr('label.app.apple.health'),
    default: tr('label.app.health.connect'),
  });

  return (
    <View style={styles.container}>
      <Image
        style={styles.image}
        source={Platform.select({
          ios: require('@images/apple_health_icon.png'),
          default: require('@images/health_connect_icon.png'),
        })}
      />
      <ParsedText
        style={styles.text}
        parse={[
          {
            pattern: new RegExp(appName, 'i'),
            style: styles.boldText,
          },
        ]}>
        {tr('settings.connect.message', { app: appName })}
      </ParsedText>
      <Button style={styles.button} onPress={onConnectPress}>
        {tr('button.connect')}
      </Button>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    height: sp(194),
    borderRadius: sp(16),
    backgroundColor: Colors.COOL_GREY_20,
    paddingHorizontal: sp(24),
  },

  image: {
    width: sp(68),
    height: sp(68),
  },

  boldText: {
    ...Fonts.b1B,
  },

  text: {
    ...Fonts.b1M,
    color: Colors.PRIMARY_DARK_BLUE,
    textAlign: 'center',
  },

  button: {
    height: sp(50),
    marginTop: sp(10),
  },
});

export default Disconnected;
