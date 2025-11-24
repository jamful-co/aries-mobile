import Colors from '@constants/Colors';
import Fonts from '@constants/Fonts';
import { sp } from '@utils/index';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingTop: sp(20),
    paddingHorizontal: sp(24),
  },

  title: {
    ...Fonts.h5,
    color: '#141414',
  },

  descriptionContainer: {
    marginTop: sp(8),
    marginBottom: sp(20),
  },

  description: {
    ...Fonts.b1M,
    color: '#525252',
  },

  searchBarContainer: {
    height: sp(50),
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: sp(11),
    backgroundColor: Colors.COOL_GREY_10,
    borderRadius: sp(16),
    borderWidth: sp(2),
  },

  icon: {
    marginVertical: sp(13),
  },

  input: {
    flex: 1,
    marginLeft: sp(8),
    marginRight: sp(12),
    ...Fonts.b2B,
    lineHeight: undefined,
    color: Colors.PRIMARY_DARK_BLUE,
  },

  requestButton: {
    alignSelf: 'flex-end',
    height: sp(50),
    backgroundColor: Colors.COOL_GREY_20,
    paddingHorizontal: sp(20),
    borderRadius: sp(16),
    marginTop: sp(10),
  },

  requestButtonLabel: {
    color: Colors.PRIMARY_BLUE,
  },
});

export default styles;
