import Colors from '@constants/Colors';
import Svg, { Path } from 'react-native-svg';

interface Props {
  size?: number;
  color?: Colors;
}

const Locked = ({ size = 24, color = Colors.PRIMARY_BLUE }: Props) => {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M12.0002 1.18935C8.39893 1.18935 5.47954 4.10873 5.47954 7.70998V9.86844H4.15385C3.79274 9.86844 3.5 10.1612 3.5 10.5223V21.4576C3.5 21.8187 3.79274 22.1114 4.15385 22.1114H19.8462C20.2073 22.1114 20.5 21.8187 20.5 21.4576V10.5223C20.5 10.1612 20.2073 9.86844 19.8462 9.86844H18.5208V7.70997C18.5208 4.10873 15.6014 1.18935 12.0002 1.18935ZM16.2977 9.86844V7.70997C16.2977 5.3365 14.3736 3.41242 12.0002 3.41242C9.6267 3.41242 7.70262 5.3365 7.70262 7.70998V9.86844H16.2977Z"
        fill={color}
      />
      <Path d="M11.2275 13.367H12.773V18.2456H11.2275V13.367Z" fill="white" />
    </Svg>
  );
};

export default Locked;
