import Colors from '@constants/Colors';
import { Path, Svg } from 'react-native-svg';

interface Props {
  size?: number;
  color?: Colors;
}

const Home = ({ size = 24, color = Colors.BLACK }: Props) => {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M14.5499 3.74844L19.7288 7.57737C20.7178 8.30895 21.5 9.88613 21.5 11.1688V17.6105C21.5 20.0333 19.6389 22 17.3462 22H14.5V17.5C14.5 16.6716 13.8284 16 13 16H12C11.1716 16 10.5 16.6716 10.5 17.5V22H7.65385C5.36114 22 3.5 20.0238 3.5 17.601V11.0453C3.5 9.84813 4.21029 8.32796 5.10939 7.58687L9.61389 3.87195C10.9715 2.76033 13.1384 2.70332 14.5499 3.74844Z"
        fill={color}
      />
    </Svg>
  );
};

export default Home;
