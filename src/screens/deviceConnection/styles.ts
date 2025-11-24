import Colors from '@constants/Colors';
import Fonts from '@constants/Fonts';
import { sp } from '@utils/index';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  banner: {
    marginHorizontal: sp(16),
  },

  loadingContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },

  itemContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingLeft: sp(8),
    paddingRight: sp(23),
  },

  icon: {
    width: sp(80),
    height: sp(80),
  },

  itemCenter: {
    flex: 1,
  },

  itemTitle: {
    ...Fonts.b1B,
    color: Colors.PRIMARY_DARK_BLUE,
  },

  itemDesc: {
    ...Fonts.b2M,
    color: Colors.COOL_GREY_80,
  },

  connectButton: {
    alignSelf: 'center',
    height: sp(36),
    borderRadius: sp(8),
    backgroundColor: Colors.COOL_GREY_20,
  },

  connectButtonLabel: {
    marginHorizontal: sp(11),
    color: Colors.PRIMARY_BLUE,
  },
});

export default styles;
