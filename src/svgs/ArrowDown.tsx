import Colors from '@constants/Colors';
import Svg, { Path } from 'react-native-svg';

interface Props {
  color?: Colors;
  size?: number;
}

const ArrowDown = ({ color = Colors.PRIMARY_BLUE, size = 12 }: Props) => {
  return (
    <Svg width={size} height={size} viewBox="0 0 12 12" fill="none">
      <Path
        d="M7.6665 0.712585V5.63566C7.6665 5.91181 7.89036 6.13566 8.1665 6.13566H9.80564C10.2493 6.13566 10.4732 6.67044 10.1619 6.98651L6.35608 10.8509C6.16022 11.0497 5.83945 11.0497 5.64359 10.8509L1.83779 6.98651C1.52651 6.67044 1.75041 6.13566 2.19403 6.13566H3.83317C4.10931 6.13566 4.33317 5.91181 4.33317 5.63566L4.33317 0.712585C4.33317 0.436443 4.55702 0.212585 4.83317 0.212585L7.1665 0.212585C7.44264 0.212585 7.6665 0.436443 7.6665 0.712585Z"
        fill={color}
      />
    </Svg>
  );
};

export default ArrowDown;
