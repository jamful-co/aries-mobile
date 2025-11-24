import Colors from '@constants/Colors';
import React from 'react';
import { StyleSheet, View } from 'react-native';

const SplashScreen = (): JSX.Element => {
  return <View style={styles.container} />;
};

const styles = StyleSheet.create({
  container: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: Colors.PRIMARY_BLUE,
  },
});

export default SplashScreen;
