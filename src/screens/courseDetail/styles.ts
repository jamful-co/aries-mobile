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

  courseInfoView: {
    paddingTop: sp(19),
    paddingBottom: sp(24),
  },

  courseName: {
    ...Fonts.h5,
    color: Colors.PRIMARY_DARK_BLUE,
    marginTop: sp(4),
  },

  courseInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: sp(10),
  },

  courseInfoIcon: {
    marginRight: sp(6),
  },

  courseInfoPeakText: {
    ...Fonts.b1B,
    color: Colors.PRIMARY_DARK_BLUE,
  },

  courseInfoPeakName: {
    ...Fonts.b1B,
    color: Colors.PRIMARY_DARK_BLUE,
    marginLeft: sp(10),
  },

  courseInfoAddress: {
    ...Fonts.b2M,
    color: Colors.PRIMARY_DARK_BLUE,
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
  },

  separator: {
    height: sp(6),
    width: '100%',
    backgroundColor: Colors.COOL_GREY_5,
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

  photoSection: {
    marginHorizontal: sp(24),
  },

  difficultySection: {
    marginTop: sp(24),
    marginHorizontal: sp(24),
  },

  weatherSection: {
    marginHorizontal: sp(24),
  },

  spacer: {
    height: sp(40),
    width: '100%',
  },

  dummyView: {
    height: sp(300),
    backgroundColor: Colors.COOL_GREY_20,
  },

  grid: {
    flexWrap: 'wrap',
    flexDirection: 'row',
  },

  currentWeather: {
    marginHorizontal: sp(24),
  },

  playButton: {
    marginTop: sp(10),
    marginHorizontal: sp(24),
    height: sp(50),
    backgroundColor: Colors.COOL_GREY_20,
  },

  playButtonContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },

  playText: {
    marginLeft: sp(5),
    color: Colors.PRIMARY_BLUE,
  },
});

export default styles;
