import Colors from '@constants/Colors';
import Svg, { Path } from 'react-native-svg';

interface Props {
  color?: Colors;
  size?: number;
}

const Completed = ({ size = 24, color = Colors.PRIMARY_BLUE }: Props) => {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M12 20.75C16.8325 20.75 20.75 16.8325 20.75 12C20.75 7.16751 16.8325 3.25 12 3.25C7.16751 3.25 3.25 7.16751 3.25 12C3.25 16.8325 7.16751 20.75 12 20.75ZM12 22C17.5228 22 22 17.5228 22 12C22 6.47715 17.5228 2 12 2C6.47715 2 2 6.47715 2 12C2 17.5228 6.47715 22 12 22Z"
        fill={color}
      />
      <Path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M17.4419 8.43306C17.686 8.67714 17.686 9.07286 17.4419 9.31694L11.1919 15.5669C10.9479 15.811 10.5521 15.811 10.3081 15.5669L7.18306 12.4419C6.93898 12.1979 6.93898 11.8021 7.18306 11.5581C7.42714 11.314 7.82286 11.314 8.06694 11.5581L10.75 14.2411L16.5581 8.43306C16.8021 8.18898 17.1979 8.18898 17.4419 8.43306Z"
        fill={color}
      />
    </Svg>
  );
};

export default Completed;
