import Colors from '@constants/Colors';
import Fonts from '@constants/Fonts';
import { sp } from '@utils/index';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },

  header: {
    backgroundColor: 'transparent',
  },

  headerLeft: {
    paddingLeft: sp(14),
  },

  closeButton: {
    width: sp(38),
    height: sp(38),
    backgroundColor: 'rgba(255, 255, 255, 0.10)',
    borderRadius: sp(100),
    alignItems: 'center',
    justifyContent: 'center',
  },

  textContainer: {
    paddingRight: sp(16),
    alignItems: 'center',
    justifyContent: 'center',
  },

  toolbar: {
    position: 'absolute',
    width: '100%',
    backgroundColor: Colors.BLACK,
    zIndex: 1,
  },

  bottomToolBar: {
    bottom: 0,
    alignItems: 'flex-end',
  },

  footerText: {
    ...Fonts.b2M,
    color: Colors.WHITE,
  },
});

export default styles;
