import Colors from '@constants/Colors';
import Fonts from '@constants/Fonts';
import { sp } from '@utils/index';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },

  poster: {
    position: 'absolute',
    left: 0,
    top: 0,
    width: '100%',
    height: '100%',
  },

  content: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },

  text: {
    ...Fonts.h7,
    marginTop: sp(18),
    textAlign: 'center',
    color: Colors.WHITE,
  },

  buttons: {
    marginHorizontal: sp(30),
    marginBottom: sp(67),
  },
});

export default styles;
