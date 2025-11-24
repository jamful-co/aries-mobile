import React from 'react';
import * as SVG from '@svgs/index';
import { View, StyleSheet, ScrollView, Text } from 'react-native';
import Colors from '@constants/Colors';
import { sp } from '@utils/index';

const SVGCollection = (): JSX.Element => {
  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.contentContainer}>
      {Object.keys(SVG).map((key, index): JSX.Element => {
        // @ts-ignore
        const SVGComponent = SVG[key];
        return (
          <View key={`${index}`} style={styles.row}>
            <SVGComponent />
            <Text style={styles.text}>{key}</Text>
          </View>
        );
      })}
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: Colors.COOL_GREY_10,
  },

  contentContainer: {
    paddingBottom: sp(20),
  },

  row: {
    margin: sp(10),
    alignItems: 'center',
  },

  text: {
    textAlign: 'center',
    marginTop: sp(10),
  },
});

export default SVGCollection;
