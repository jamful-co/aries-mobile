import Colors from '@constants/Colors';
import Fonts from '@constants/Fonts';
import { sp } from '@utils/index';
import { tr } from '@utils/intl';
import React from 'react';
import { Image, Platform, StyleSheet, Text, View } from 'react-native';

const Connected = (): JSX.Element => {
  return (
    <View style={[styles.container]}>
      <View style={{ flexDirection: 'row', alignItems: 'center' }}>
        <Image
          style={styles.image}
          source={Platform.select({
            ios: require('@images/apple_health_icon.png'),
            default: require('@images/health_connect_icon.png'),
          })}
        />
        <Text style={styles.text}>
          {Platform.select({
            ios: tr('settings.connect.apple.health'),
            default: tr('settings.connect.health.connect'),
          })}
        </Text>
      </View>

      <Text style={styles.status}>{tr('label.connected')}</Text>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    height: sp(62),
    borderRadius: sp(16),
    backgroundColor: Colors.COOL_GREY_20,
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingRight: sp(12),
  },

  image: {
    width: sp(62),
    height: sp(62),
  },

  text: {
    ...Fonts.b1B,
    color: Colors.PRIMARY_DARK_BLUE,
  },

  status: {
    ...Fonts.b3B,
    color: Colors.PRIMARY_BLUE,
  },
});

export default Connected;
