import Touchable from '@components/Touchable';
import Colors from '@constants/Colors';
import Fonts from '@constants/Fonts';
import ChevronRight from '@svgs/ChevronRight';
import Plan from '@svgs/Plan';
import { sp } from '@utils/index';
import { tr } from '@utils/intl';
import { Linking, StyleSheet, Text } from 'react-native';

interface Props {
  reservationUrl?: string;
}

const ReservationButton = ({ reservationUrl }: Props) => {
  if (!reservationUrl) {
    return null;
  }

  const handleReserverPress = () => {
    Linking.openURL(reservationUrl);
  };

  return (
    <Touchable style={styles.reserveButton} onPress={handleReserverPress}>
      <Plan size={sp(16)} />
      <Text style={styles.reserveButtonLabel}>{tr('course.detail.reservation')}</Text>
      <ChevronRight size={sp(14)} color={Colors.PRIMARY_BLUE} />
    </Touchable>
  );
};

const styles = StyleSheet.create({
  reserveButton: {
    alignSelf: 'flex-start',
    marginTop: sp(10),
    flexDirection: 'row',
    paddingVertical: sp(7),
    paddingHorizontal: sp(8),
    borderRadius: sp(8),
    backgroundColor: Colors.COOL_GREY_20,
    alignItems: 'center',
  },

  reserveButtonLabel: {
    ...Fonts.b2B,
    color: Colors.PRIMARY_BLUE,
    marginHorizontal: sp(4),
  },
});

export default ReservationButton;
