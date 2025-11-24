import React from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import Colors from '@constants/Colors';
import Fonts from '@constants/Fonts';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

const FontTestScreen = (): JSX.Element => {
  const insets = useSafeAreaInsets();
  return (
    <ScrollView style={styles.container} contentContainerStyle={{ paddingBottom: insets.bottom }}>
      {Object.entries(Fonts).map(([key, value], index) => {
        return (
          <View key={`font-${index}`} style={styles.itemBox}>
            <Text style={styles.title}>{`Font Name: ${key}`}</Text>
            <Text style={value}>Lorem Ipsum is simply dummy text of the printing and typesetting industry.</Text>
          </View>
        );
      })}
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },

  itemBox: {
    paddingVertical: 10,
    paddingHorizontal: 10,
    borderBottomColor: Colors.BLACK,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },

  title: {
    fontFamily: 'Popins',
    marginBottom: 5,
    color: Colors.BLACK,
    fontSize: 17,
  },

  text: {
    fontFamily: 'Popins',
    fontSize: 15,
    color: Colors.BLACK,
  },
});

export default FontTestScreen;
