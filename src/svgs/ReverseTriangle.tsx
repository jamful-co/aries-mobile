import Colors from '@constants/Colors';
import type { StyleProp, ViewStyle } from 'react-native';
import Svg, { Path } from 'react-native-svg';

interface Props {
  style?: StyleProp<ViewStyle>;
  color?: Colors;
}

const ReverseTriangle = ({ style, color = Colors.WHITE }: Props) => {
  return (
    <Svg style={style} width="12" height="9" viewBox="0 0 12 9" fill="none">
      <Path
        d="M6.79241 7.97064C6.3921 8.49064 5.6079 8.49064 5.20759 7.97064L0.31117 1.61C-0.195027 0.952426 0.273737 1.19999e-06 1.10358 1.12744e-06L10.8964 2.71323e-07C11.7263 1.98776e-07 12.195 0.952425 11.6888 1.60999L6.79241 7.97064Z"
        fill={color}
      />
    </Svg>
  );
};

export default ReverseTriangle;
