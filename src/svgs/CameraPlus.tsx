import Colors from '@constants/Colors';
import { sp } from '@utils/index';
import Svg, { Path } from 'react-native-svg';

interface Props {
  color?: Colors;
  size?: number;
}

const CameraPlus = ({ color = Colors.COOL_GREY_50, size = 28 }: Props) => {
  return (
    <Svg width={size} height={size} viewBox="0 0 28 28" fill="none">
      <Path
        d="M25.6663 13.4168V17.0335C25.6663 19.6471 25.6663 20.9539 25.1577 21.9521C24.7103 22.8302 23.9964 23.5441 23.1183 23.9915C22.12 24.5002 20.8133 24.5002 18.1997 24.5002H9.79967C7.1861 24.5002 5.87931 24.5002 4.88105 23.9915C4.00296 23.5441 3.28905 22.8302 2.84164 21.9521C2.33301 20.9539 2.33301 19.6471 2.33301 17.0335V10.9668C2.33301 8.35325 2.33301 7.04646 2.84164 6.04821C3.28905 5.17012 4.00296 4.45621 4.88105 4.0088C5.87931 3.50016 7.1861 3.50016 9.79967 3.50016H14.583M22.1663 9.3335V2.3335M18.6663 5.8335H25.6663M18.6663 14.0002C18.6663 16.5775 16.577 18.6668 13.9997 18.6668C11.4223 18.6668 9.33301 16.5775 9.33301 14.0002C9.33301 11.4228 11.4223 9.3335 13.9997 9.3335C16.577 9.3335 18.6663 11.4228 18.6663 14.0002Z"
        stroke={color}
        strokeWidth={sp(1.75)}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
};

export default CameraPlus;
