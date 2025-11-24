import React from 'react';
import { Image, StyleSheet, Text, View } from 'react-native';
import Button from './Button';
import Fonts from '@constants/Fonts';
import Colors from '@constants/Colors';
import { sp } from '@utils/index';
import { tr } from '@utils/intl';

interface Props {
  onPress: () => void;
}

const NetworkErrorView = ({ onPress }: Props): JSX.Element => {
  return (
    <View style={styles.networkErrorView}>
      <Image style={styles.networkErrorIcon} source={require('@images/network.png')} />

      <View style={styles.networkErrorCenter}>
        <Text style={styles.networkErrorTitle}>{tr('error.network.title')}</Text>

        <Text style={styles.networkErrorDesc}>{tr('error.network.message')}</Text>
      </View>

      <Button style={styles.networkErrorButton} labelStyle={styles.networkErrorButtonLabel} onPress={onPress}>
        {tr('button.error.retry')}
      </Button>
    </View>
  );
};

const styles = StyleSheet.create({
  networkErrorView: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },

  networkErrorCenter: {
    marginTop: sp(20),
    marginBottom: sp(60),
  },

  networkErrorIcon: {
    width: sp(80),
    height: sp(80),
  },

  networkErrorTitle: {
    textAlign: 'center',
    ...Fonts.h6,
    color: Colors.PRIMARY_DARK_BLUE,
    marginBottom: sp(12),
  },

  networkErrorDesc: {
    textAlign: 'center',
    ...Fonts.b1M,
    color: Colors.COOL_GREY_80,
  },

  networkErrorButton: {
    marginHorizontal: sp(24),
    borderRadius: sp(16),
    backgroundColor: Colors.COOL_GREY_20,
  },

  networkErrorButtonLabel: {
    color: Colors.PRIMARY_BLUE,
  },
});

export default NetworkErrorView;
