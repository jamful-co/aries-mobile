import Colors from '@constants/Colors';
import Fonts from '@constants/Fonts';
import { sp } from '@utils/index';
import { StyleSheet } from 'react-native';

export default StyleSheet.create({
  container: {
    flex: 1,
  },

  contentContainer: {
    marginHorizontal: sp(23),
  },

  guideContainer: {
    marginTop: sp(76),
    marginBottom: sp(45),
  },

  title: {
    ...Fonts.h4,
    color: Colors.PRIMARY_DARK_BLUE,
  },

  description: {
    marginTop: sp(10),
    ...Fonts.b1R,
    color: Colors.PRIMARY_DARK_BLUE,
  },

  footer: {
    marginTop: sp(48),
    alignItems: 'center',
    paddingBottom: sp(16),
  },

  disabledButton: {
    width: sp(100),
    height: sp(100),
    margin: sp(14),
    backgroundColor: Colors.COOL_GREY_20,
    borderRadius: sp(50),
    justifyContent: 'center',
    alignItems: 'center',
  },

  disabledButtonText: {
    ...Fonts.h7,
    color: Colors.COOL_GREY_50,
  },

  disabledText: {
    marginTop: sp(5),
    ...Fonts.b2M,
    color: Colors.PRIMARY_BLUE,
  },
});
