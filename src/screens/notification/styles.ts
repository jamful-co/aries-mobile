import Colors from '@constants/Colors';
import Fonts from '@constants/Fonts';
import { sp } from '@utils/index';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  scaleToFit: {
    flex: 1,
  },

  container: {
    paddingHorizontal: sp(24),
  },

  loadingContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },

  settingButton: {
    paddingHorizontal: sp(20),
    paddingVertical: sp(9),
    borderRadius: sp(8),
    backgroundColor: Colors.COOL_GREY_20,
  },

  settingButtonText: {
    ...Fonts.b2B,
    color: Colors.PRIMARY_BLUE,
  },

  separator: {
    width: '100%',
    height: sp(1),
    backgroundColor: Colors.COOL_GREY_20,
  },

  generalSection: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: sp(20),
  },

  itemTitle: {
    ...Fonts.b1B,
    color: Colors.PRIMARY_DARK_BLUE,
    marginBottom: sp(3),
  },

  itemDesc: {
    ...Fonts.b2M,
    color: Colors.COOL_GREY_80,
  },

  raceSection: {
    paddingVertical: sp(20),
  },

  raceTitle: {
    ...Fonts.b1B,
    color: Colors.PRIMARY_DARK_BLUE,
    marginBottom: sp(3),
  },

  raceDesc: {
    ...Fonts.b2M,
    color: Colors.COOL_GREY_80,
    marginBottom: sp(16),
  },

  raceItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: sp(24),
  },

  raceItemText: {
    flex: 1,
    ...Fonts.b2M,
    color: Colors.COOL_GREY_80,
  },

  disabledView: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(255, 255, 255, 0.6)',
  },
});

export default styles;
