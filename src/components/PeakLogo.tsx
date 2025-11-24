import Colors from '@constants/Colors';
import Peak from '@svgs/Peak';
import PeakTextLogo from '@svgs/PeakTextLogo';
import { sp } from '@utils/index';
import type { StyleProp, ViewStyle } from 'react-native';
import { StyleSheet, View } from 'react-native';

interface Props {
  style?: StyleProp<ViewStyle>;
  textColor?: Colors;
  logoSize?: number;
  textWidth?: number;
  textHeight?: number;
}

const PeakLogo = ({ style, textColor = Colors.PRIMARY_DARK_BLUE, textWidth = 43, textHeight = 16 }: Props) => {
  return (
    <View style={[styles.container, style]}>
      <Peak style={styles.logo} size={sp(20)} />
      <PeakTextLogo color={textColor} width={sp(textWidth)} height={sp(textHeight)} />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
  },

  logo: {
    borderRadius: sp(4),
    overflow: 'hidden',
    marginRight: sp(9),
  },
});

export default PeakLogo;
