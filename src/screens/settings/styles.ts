import Colors from '@constants/Colors';
import Fonts from '@constants/Fonts';
import { sp } from '@utils/index';
import { StyleSheet } from 'react-native';

export default StyleSheet.create({
  container: {
    backgroundColor: Colors.WHITE,
    marginHorizontal: sp(24),
  },

  profileSection: {
    marginTop: sp(16),
  },

  healthConnectionSection: {
    marginTop: sp(20),
  },

  dividerLine: {
    marginTop: sp(25),
    borderTopWidth: sp(1),
    borderColor: Colors.COOL_GREY_20,
  },

  logoutButton: {
    marginTop: sp(20),
    marginBottom: sp(55),
  },

  logout: {
    ...Fonts.b2M,
    color: Colors.COOL_GREY_80,
  },
});
