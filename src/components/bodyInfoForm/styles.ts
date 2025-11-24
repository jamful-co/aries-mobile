import Colors from '@constants/Colors';
import Fonts from '@constants/Fonts';
import { sp } from '@utils/index';
import { StyleSheet } from 'react-native';

export default StyleSheet.create({
  genderContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginHorizontal: sp(14),
    marginBottom: sp(23),
  },

  genderButton: {
    alignItems: 'center',
  },

  gender: {
    width: sp(76),
    height: sp(76),
    borderRadius: sp(40),
    borderWidth: sp(3),
    borderColor: 'transparent',
    backgroundColor: Colors.COOL_GREY_10,
    justifyContent: 'center',
    alignItems: 'center',
  },

  selectedGender: {
    borderColor: Colors.PRIMARY_BLUE,
  },

  image: {
    width: sp(48),
    height: sp(48),
  },

  genderLabel: {
    marginTop: sp(5),
    ...Fonts.b2R,
    color: Colors.COOL_GREY_80,
  },

  selectedGenderLabel: {
    ...Fonts.b2B,
    color: Colors.PRIMARY_BLUE,
  },

  gap: {
    marginTop: sp(12),
  },

  validationText: {
    marginTop: sp(10),
    ...Fonts.b3B,
    color: Colors.PRIMARY_ORANGE,
    alignSelf: 'flex-end',
    height: sp(17),
  },
});
