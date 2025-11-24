import Colors from '@constants/Colors';
import Fonts from '@constants/Fonts';
import { sp } from '@utils/index';
import { StyleSheet } from 'react-native';

export default StyleSheet.create({
  container: {
    flex: 1,
  },

  contentContainer: {
    paddingHorizontal: sp(24),
  },

  profileImageButton: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
  },

  image: {
    flex: 1,
    alignSelf: 'center',
  },

  pencil: {
    position: 'absolute',
    bottom: sp(3),
    right: -sp(6),
    backgroundColor: Colors.WHITE,
    borderRadius: sp(100),
    overflow: 'hidden',
  },

  nicknameBox: {
    flexDirection: 'row',
    paddingTop: sp(16),
    paddingBottom: sp(20),
    borderBottomWidth: 0.7,
    borderBottomColor: Colors.COOL_GREY_20,
  },

  email: {
    marginTop: sp(12),
    marginBottom: sp(20),
    ...Fonts.b1M,
    color: Colors.COOL_GREY_80,
    textAlign: 'center',
  },

  label: {
    marginRight: sp(15),
    ...Fonts.b1B,
    color: Colors.PRIMARY_DARK_BLUE,
  },

  text: {
    flex: 1,
    ...Fonts.b1B,
    color: Colors.PRIMARY_BLUE,
  },

  bodyInfoContainer: {
    marginTop: sp(20),
  },

  bodyInfo: {
    marginTop: sp(24),
  },

  saveButton: {
    marginTop: sp(13),
    marginBottom: sp(67),
  },
});
