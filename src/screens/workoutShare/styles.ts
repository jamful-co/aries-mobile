import Colors from '@constants/Colors';
import Fonts from '@constants/Fonts';
import { sp } from '@utils/index';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },

  loadingContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },

  shareLaterText: {
    ...Fonts.b1B,
    color: Colors.PRIMARY_BLUE,
    marginRight: sp(20),
  },
});

export default styles;
