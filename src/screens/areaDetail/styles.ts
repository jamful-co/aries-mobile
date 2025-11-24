import Colors from '@constants/Colors';
import Fonts from '@constants/Fonts';
import { sp } from '@utils/index';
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

  invalidAccessErrorView: {
    flex: 1,
    opacity: 0.2,
    backgroundColor: Colors.BLACK,
  },

  imageView: {
    width: '100%',
    aspectRatio: 1.05,
    backgroundColor: 'red',
  },

  areaInfoView: {
    paddingTop: sp(19),
    paddingBottom: sp(24),
  },

  areaName: {
    ...Fonts.h5,
    color: Colors.PRIMARY_DARK_BLUE,
  },

  areaInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: sp(10),
  },

  areaInfoIcon: {
    marginRight: sp(6),
  },

  areaInfoPeakText: {
    ...Fonts.b1B,
    color: Colors.PRIMARY_DARK_BLUE,
  },

  areaInfoPeakName: {
    ...Fonts.b2M,
    color: Colors.COOL_GREY_80,
    marginLeft: sp(8),
  },

  areaInfoAddress: {
    ...Fonts.b2M,
    color: Colors.PRIMARY_DARK_BLUE,
  },

  areaInfoReserveButton: {
    alignSelf: 'flex-start',
    marginTop: sp(10),
    flexDirection: 'row',
    paddingVertical: sp(7),
    paddingHorizontal: sp(8),
    borderRadius: sp(8),
    backgroundColor: Colors.COOL_GREY_20,
    alignItems: 'center',
  },

  areaInfoReserveButtonLabel: {
    ...Fonts.b2B,
    color: Colors.PRIMARY_BLUE,
    marginHorizontal: sp(4),
  },

  currentWeather: {
    marginHorizontal: sp(24),
  },

  separator: {
    height: sp(6),
    width: '100%',
    backgroundColor: Colors.COOL_GREY_5,
  },

  showAllCoursesButton: {
    marginHorizontal: sp(24),
    backgroundColor: Colors.COOL_GREY_20,
    height: sp(50),
  },

  showAllCoursesButtonLabel: {
    ...Fonts.b2B,
    color: Colors.PRIMARY_BLUE,
  },

  recommend: {
    paddingTop: sp(24),
    paddingHorizontal: sp(24),
  },

  sectionTitle: {
    ...Fonts.h7,
    color: Colors.PRIMARY_DARK_BLUE,
    marginBottom: sp(12),
  },

  spacer: {
    height: sp(40),
    width: '100%',
  },

  dummyView: {
    marginHorizontal: sp(24),
    height: sp(300),
    backgroundColor: Colors.COOL_GREY_20,
    alignItems: 'center',
    justifyContent: 'center',
  },

  grid: {
    flexWrap: 'wrap',
    flexDirection: 'row',
  },

  bookmark: {
    alignItems: 'center',
  },

  bookmarkCount: {
    ...Fonts.b2M,
    color: Colors.COOL_GREY_80,
    marginTop: sp(3),
  },

  restrictionInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: sp(10),
  },

  restrictionRealtime: {
    ...Fonts.b2M,
    color: Colors.PRIMARY_DARK_BLUE,
    marginLeft: sp(6),
    marginRight: sp(3),
  },

  restrictionType: {
    ...Fonts.b2M,
    color: Colors.WARNING,
    marginLeft: sp(6),
    marginRight: sp(3),
  },

  restrictionDuration: {
    ...Fonts.b2M,
    color: Colors.PRIMARY_DARK_BLUE,
    marginRight: sp(3),
  },
});

export default styles;
