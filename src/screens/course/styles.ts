import Colors from '@constants/Colors';
import Fonts from '@constants/Fonts';
import { sp } from '@utils/index';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },

  loading: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },

  contentContainer: {
    paddingBottom: sp(50),
  },

  searchBarContainer: {
    marginTop: sp(24),
    marginHorizontal: sp(20),
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: sp(11),
    backgroundColor: Colors.COOL_GREY_10,
    borderRadius: sp(16),
    borderWidth: sp(1),
    borderColor: 'rgba(41, 105, 255, 0.11)',
    height: sp(50),
  },

  searchBarIcon: {
    marginVertical: sp(13),
  },

  searchBarText: {
    flex: 1,
    marginLeft: sp(8),
    marginRight: sp(12),
    ...Fonts.b2B,
    color: Colors.PRIMARY_DARK_BLUE,
  },
});

export default styles;
