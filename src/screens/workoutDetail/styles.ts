import Colors from '@constants/Colors';
import Fonts from '@constants/Fonts';
import { sp } from '@utils/index';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },

  headerRight: {
    marginRight: sp(16),
  },

  loadingContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },

  contentContainer: {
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
    ...Fonts.b1B,
    color: Colors.PRIMARY_DARK_BLUE,
  },

  quantityValueLarge: {
    ...Fonts.h6,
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

  header: {
    flexDirection: 'row',
    marginVertical: sp(16),
    marginHorizontal: sp(20),
  },

  profileImage: {
    width: sp(36),
    height: sp(36),
  },

  nickname: {
    ...Fonts.b2B,
    color: Colors.PRIMARY_DARK_BLUE,
  },

  infoContainer: {
    flex: 1,
    marginLeft: sp(9),
  },

  workoutDate: {
    flexDirection: 'row',
    alignItems: 'center',
  },

  workoutDateText: {
    ...Fonts.b3M,
    color: Colors.COOL_GREY_80,
    marginLeft: sp(2),
  },

  workoutTitle: {
    ...Fonts.b1B,
    color: Colors.PRIMARY_DARK_BLUE,
    marginBottom: sp(20),
    marginHorizontal: sp(22),
  },

  workoutDescription: {
    marginHorizontal: sp(22),
    marginBottom: sp(20),
  },

  successContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginHorizontal: sp(20),
    paddingVertical: sp(12),
    borderBottomWidth: 1,
    borderColor: Colors.COOL_GREY_20,
  },

  medalContainer: {
    flexDirection: 'row',
  },

  resultContainer: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
  },

  workoutProgress: {
    ...Fonts.b2B,
    color: Colors.PRIMARY_DARK_BLUE,
  },

  workoutTarget: {
    ...Fonts.b2M,
    color: Colors.COOL_GREY_80,
  },

  medalText: {
    marginLeft: sp(7),
    ...Fonts.b1B,
    color: Colors.PRIMARY_DARK_BLUE,
  },

  addPhotoButton: {
    marginTop: sp(12),
    marginHorizontal: sp(24),
    height: sp(48),
    backgroundColor: Colors.COOL_GREY_20,
  },

  addPhotoButtonLabel: {
    ...Fonts.b2B,
    color: Colors.PRIMARY_BLUE,
  },

  courseLink: {
    flexDirection: 'row',
    alignItems: 'center',
    marginLeft: sp(22),
    marginRight: sp(31),
    marginBottom: sp(10),
  },

  courseLinkText: {
    flexShrink: 1,
    marginRight: sp(1),
    ...Fonts.b2M,
    color: Colors.COOL_GREY_80,
  },
});

export default styles;
