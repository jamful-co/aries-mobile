import Colors from '@constants/Colors';
import { sp } from '@utils/index';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.BLACK,
  },

  listContainer: {
    flexGrow: 1,
  },

  loading: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },

  closeButton: {
    width: sp(38),
    height: sp(38),
    backgroundColor: 'rgba(255, 255, 255, 0.10)',
    borderRadius: sp(100),
    alignItems: 'center',
    justifyContent: 'center',
  },
});

export default styles;
