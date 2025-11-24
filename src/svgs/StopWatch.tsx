import Colors from '@constants/Colors';
import Svg, { Path } from 'react-native-svg';

interface Props {
  size?: number;
  color?: Colors;
}

const StopWatch = ({ size = 24, color = Colors.PRIMARY_BLUE }: Props) => {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M10 2H14V3.20015C15.86 3.57788 17.5326 4.47188 18.8609 5.72487L20.2929 4.29289L21.7071 5.70711L20.1749 7.23931C21.3242 8.86771 22 10.8559 22 13C22 18.5228 17.5228 23 12 23C6.47715 23 2 18.5228 2 13C2 8.16208 5.43552 4.12658 10 3.20004V2ZM12 5C7.58172 5 4 8.58172 4 13C4 17.4183 7.58172 21 12 21C16.4183 21 20 17.4183 20 13C20 11.0163 19.2793 9.20354 18.0842 7.80531C16.6154 6.08679 14.4351 5 12 5ZM11 14V7.5H13V14H11Z"
        fill={color}
      />
    </Svg>
  );
};

export default StopWatch;
