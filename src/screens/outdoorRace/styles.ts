import Colors from '@constants/Colors';
import { sp } from '@utils/index';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },

  footer: {
    backgroundColor: Colors.WHITE,
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    paddingHorizontal: sp(24),
  },
});

export default styles;
