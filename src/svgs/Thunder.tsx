import Colors from '@constants/Colors';
import Svg, { Path } from 'react-native-svg';

interface Props {
  color?: Colors;
  size?: number;
}

const Thunder = ({ color = Colors.BLACK, size = 24 }: Props) => {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path d="M6 12.7143L10.1053 2H16.2895L12.1842 9.14286H18L6.71053 22L10.1316 12.7143H6Z" fill={color} />
    </Svg>
  );
};

export default Thunder;
