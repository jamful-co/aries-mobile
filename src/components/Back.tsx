import ChevronLeft from '@svgs/ChevronLeft';
import { sp } from '@utils/index';
import { Platform, StyleSheet, View } from 'react-native';

interface Props {
  color: string;
}

const Back = ({ color }: Props) => {
  return (
    <View style={styles.backIcon}>
      <ChevronLeft size={sp(20)} color={color} />
    </View>
  );
};

const styles = StyleSheet.create({
  backIcon: {
    width: sp(28),
    height: sp(28),
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: Platform.OS === 'android' ? 0 : sp(8),
  },
});

export default Back;
