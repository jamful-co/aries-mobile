import Colors from '@constants/Colors';
import Fonts from '@constants/Fonts';
import { sp } from '@utils/index';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },

  center: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: Colors.COOL_GREY_10,
    alignItems: 'center',
    justifyContent: 'center',
  },

  destinationPin: {
    width: sp(44),
    height: sp(54),
  },

  bottom: {
    position: 'absolute',
    left: sp(24),
    right: sp(24),
    marginBottom: sp(33),
  },

  top: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: sp(12),
  },

  modeButton: {
    flexDirection: 'row',
    alignSelf: 'flex-end',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: sp(8),
    paddingVertical: sp(7),
    borderRadius: sp(8),
    backgroundColor: Colors.WHITE,
  },

  modeButtonLabel: {
    ...Fonts.b2B,
    color: Colors.PRIMARY_DARK_BLUE,
    marginLeft: sp(2),
  },

  recenter: {
    width: sp(48),
    height: sp(48),
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: sp(100),
  },
});

export default styles;
