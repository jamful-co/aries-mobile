import Colors from '@constants/Colors';
import Fonts from '@constants/Fonts';
import { sp } from '@utils/index';
import { Platform, StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },

  title: {
    ...Fonts.h4,
    color: Colors.PRIMARY_DARK_BLUE,
    marginHorizontal: sp(23),
    marginBottom: sp(12),
  },

  desc: {
    ...Fonts.b1R,
    color: Colors.PRIMARY_DARK_BLUE,
    marginHorizontal: sp(23),
  },

  center: {
    flex: 1,
    justifyContent: 'flex-end',
  },

  footer: {
    alignItems: 'center',
    backgroundColor: Colors.COOL_GREY_10,
  },

  image: {
    width: '100%',
  },

  focusAnimationBottom: {
    position: 'absolute',
    left: Platform.select({
      ios: sp(24),
      default: sp(20),
    }),
    bottom: Platform.select({
      ios: sp(70),
      default: sp(80),
    }),
    width: sp(225),
    height: sp(225),
  },

  focusAnimationTop: {
    position: 'absolute',
    left: Platform.select({
      ios: sp(24),
      default: sp(20),
    }),
    top: sp(40),
    width: sp(225),
    height: sp(225),
  },

  continueButton: {
    marginTop: 10,
    alignItems: 'center',
    justifyContent: 'center',
    width: sp(99),
    height: sp(99),
    borderRadius: sp(100),
    backgroundColor: Colors.PRIMARY_BLUE,
  },

  continueButtonText: {
    ...Fonts.h7,
    color: Colors.WHITE,
  },

  desc2: {
    ...Fonts.b2M,
    marginHorizontal: sp(30),
    marginVertical: sp(10),
    color: Colors.COOL_GREY_80,
    textAlign: 'center',
  },
});

export default styles;
