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
        d="M4.33325 10.5V5.57692C4.33325 5.30078 4.1094 5.07692 3.83326 5.07692H2.19412C1.7505 5.07692 1.52659 4.54215 1.83787 4.22608L5.64368 0.361722C5.83954 0.162848 6.1603 0.162848 6.35616 0.361722L10.162 4.22608C10.4732 4.54215 10.2493 5.07692 9.80573 5.07692H8.16659C7.89045 5.07692 7.66659 5.30078 7.66659 5.57692V10.5C7.66659 10.7761 7.44273 11 7.16659 11H4.83325C4.55711 11 4.33325 10.7761 4.33325 10.5Z"
        fill={color}
      />
    </Svg>
  );
};

export default ArrowDown;
