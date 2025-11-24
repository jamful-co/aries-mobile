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
    paddingTop: sp(24),
    paddingBottom: sp(40),
  },

  map: {
    marginHorizontal: sp(20),
    borderRadius: sp(8),
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },

  mapImage: {
    width: '100%',
    aspectRatio: 1.444,
  },

  mainRecord: {
    marginBottom: sp(20),
    marginHorizontal: sp(22),
    flexDirection: 'row',
  },

  mainRecordItemSeperator: {
    marginHorizontal: sp(20),
    width: sp(1),
    backgroundColor: Colors.COOL_GREY_20,
  },

  recordItem: {
    marginBottom: sp(12),
  },

  quantityType: {
    ...Fonts.b3M,
    color: Colors.COOL_GREY_80,
  },

  quantityValue: {
    ...Fonts.h6,
    color: Colors.PRIMARY_DARK_BLUE,
  },

  quantityValueSmall: {
    ...Fonts.b1B,
    color: Colors.PRIMARY_DARK_BLUE,
  },

  shareButton: {
    marginHorizontal: sp(24),
    marginBottom: sp(11),
  },

  subRecord: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginTop: sp(20),
    marginBottom: sp(8),
    marginHorizontal: sp(24),
  },

  dataSource: {
    flexDirection: 'row',
    alignItems: 'center',
    marginHorizontal: sp(24),
    marginBottom: sp(24),
  },

  dataSourceDevice: {
    marginLeft: sp(3),
    ...Fonts.b3M,
    color: Colors.COOL_GREY_50,
  },

  divider: {
    height: sp(1),
    marginHorizontal: sp(24),
    backgroundColor: Colors.COOL_GREY_20,
    marginBottom: sp(24),
  },
});

export default styles;
