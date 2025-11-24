import Colors from '@constants/Colors';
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

  center: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: Colors.COOL_GREY_10,
    alignItems: 'center',
    justifyContent: 'center',
  },
});

export default styles;
