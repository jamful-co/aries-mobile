import Colors from '@constants/Colors';
import Fonts from '@constants/Fonts';
import { sp } from '@utils/index';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },

  headerTitle: {
    marginHorizontal: sp(24),
    marginTop: sp(30),
    marginBottom: sp(5),
    ...Fonts.h5,
    color: Colors.PRIMARY_DARK_BLUE,
  },

  loading: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },

  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },

  emtpyTitle: {
    ...Fonts.h6,
    color: Colors.PRIMARY_DARK_BLUE,
  },

  emtpyDesc: {
    ...Fonts.b1M,
    color: Colors.COOL_GREY_80,
    marginTop: sp(12),
    marginBottom: sp(30),
  },

  emptyButton: {
    alignSelf: undefined,
    paddingHorizontal: sp(30),
    backgroundColor: Colors.COOL_GREY_20,
  },

  emptyButtonLabel: {
    color: Colors.PRIMARY_BLUE,
  },

  listContainer: {
    flex: 1,
  },

  listContentContainer: {
    flexGrow: 1,
    paddingTop: sp(25),
    paddingHorizontal: sp(24),
    paddingBottom: sp(50),
  },

  separator: {
    height: sp(10),
    width: '100%',
  },
});

export default styles;
