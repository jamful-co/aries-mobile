import Colors from '@constants/Colors';
import Fonts from '@constants/Fonts';
import { sp } from '@utils/index';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  scaleToFit: {
    flex: 1,
  },

  container: {
    paddingHorizontal: sp(24),
  },

  separator: {
    width: '100%',
    height: sp(1),
    backgroundColor: Colors.COOL_GREY_20,
  },

  sectionItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: sp(20),
  },

  itemTitle: {
    ...Fonts.b1B,
    color: Colors.PRIMARY_DARK_BLUE,
    marginBottom: sp(3),
  },

  itemDesc: {
    ...Fonts.b2M,
    color: Colors.COOL_GREY_80,
  },

  disabledView: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(255, 255, 255, 0.6)',
  },
});

export default styles;
