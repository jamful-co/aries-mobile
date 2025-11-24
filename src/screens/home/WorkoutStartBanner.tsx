import Colors from '@constants/Colors';
import Fonts from '@constants/Fonts';
import ArrowGroup from '@svgs/ArrowGroup';
import WorkoutGroup from '@svgs/WorkoutGroup';
import { sp } from '@utils/index';
import { tr } from '@utils/intl';
import { StyleSheet, Text, View } from 'react-native';
import ParsedText from 'react-native-parsed-text';

const WorkoutStartBanner = () => {
  return (
    <View style={styles.container}>
      <View style={styles.bannerContainer}>
        <Text style={styles.bannerText}>{tr('home.banner.start.title')}</Text>
        <WorkoutGroup />
        <ArrowGroup />
      </View>

      <ParsedText
        style={styles.bannerMessage}
        parse={[
          {
            pattern: new RegExp(tr('home.banner.start'), 'i'),
            style: styles.bannerMessageBold,
          },
        ]}>
        {tr('home.banner.start.message')}
      </ParsedText>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginHorizontal: sp(20),
    marginBottom: sp(30),
  },

  bannerContainer: {
    marginBottom: sp(15),
    paddingTop: sp(20),
    paddingBottom: sp(11),
    borderRadius: sp(12),
    alignItems: 'center',
    backgroundColor: Colors.COOL_GREY_10,
  },

  bannerText: {
    ...Fonts.b1B,
    color: Colors.PRIMARY_DARK_BLUE,
    textAlign: 'center',
    marginBottom: sp(8),
  },

  bannerMessage: {
    ...Fonts.b1M,
    color: Colors.PRIMARY_DARK_BLUE,
    textAlign: 'center',
  },

  bannerMessageBold: {
    ...Fonts.b1B,
    color: Colors.PRIMARY_BLUE,
  },
});

export default WorkoutStartBanner;
