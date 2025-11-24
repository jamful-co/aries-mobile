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

  contentContainer: {
    paddingHorizontal: sp(24),
  },

  footer: {
    paddingHorizontal: sp(24),
    paddingBottom: sp(7),
  },

  saveButton: {
    marginBottom: sp(12),
  },

  laterButtonText: {
    ...Fonts.b2B,
    color: Colors.PRIMARY_BLUE,
    textAlign: 'center',
  },

  startDateText: {
    ...Fonts.b1M,
    color: Colors.PRIMARY_BLUE,
    marginBottom: sp(4),
  },

  workoutTypeText: {
    ...Fonts.h5,
    color: Colors.PRIMARY_DARK_BLUE,
  },

  headerCloseButton: {
    margin: sp(8),
  },

  visibilityControl: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: sp(60),
  },

  visibilityControlButton: {
    flexDirection: 'row',
    borderRadius: sp(20),
    backgroundColor: Colors.COOL_GREY_10,
    paddingVertical: sp(8),
    paddingLeft: sp(16),
    paddingRight: sp(12),
  },

  visibilityControlButtonLabel: {
    ...Fonts.b2B,
    color: Colors.PRIMARY_BLUE,
    marginRight: sp(4),
  },
});

export default styles;
