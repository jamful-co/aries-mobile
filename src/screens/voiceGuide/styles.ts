import Colors from '@constants/Colors';
import Fonts from '@constants/Fonts';
import { sp } from '@utils/index';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingHorizontal: sp(24),
  },

  separator: {
    height: sp(1),
    width: '100%',
    backgroundColor: Colors.COOL_GREY_20,
  },

  scaleToFit: {
    flex: 1,
  },

  itemContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: sp(20),
  },

  itemTitle: {
    flex: 1,
    ...Fonts.b1B,
    color: Colors.PRIMARY_DARK_BLUE,
  },

  itemDesc: {
    ...Fonts.b2M,
    color: Colors.COOL_GREY_80,
  },

  section: {
    marginTop: sp(20),
  },

  sectionTitle: {
    ...Fonts.b1B,
    color: Colors.PRIMARY_DARK_BLUE,
    marginBottom: sp(3),
  },

  sectionDesc: {
    ...Fonts.b2M,
    color: Colors.COOL_GREY_80,
    marginBottom: sp(4),
  },

  sectionItemTitle: {
    flex: 1,
    ...Fonts.b2M,
    color: Colors.COOL_GREY_80,
  },

  sectionItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: sp(12),
  },
});

export default styles;
