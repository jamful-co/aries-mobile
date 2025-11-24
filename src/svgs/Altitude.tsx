import type { StyleProp, ViewStyle } from 'react-native';
import Svg, { Path } from 'react-native-svg';

interface Props {
  style?: StyleProp<ViewStyle>;
  size?: number;
  color?: string;
}

const Altitude = ({ style, size, color = '#2969FF' }: Props) => {
  return (
    <Svg style={style} width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M11.6186 7.54992L5.44746 17.7782L18.4276 17.7782L11.6186 7.54992ZM12.3889 4.42735C12.0001 3.84327 11.0644 3.86146 10.7032 4.46013L2.12213 18.6827C1.76478 19.275 2.2344 20 2.9754 20L21.0245 20C21.7839 20 22.2512 19.2422 21.8569 18.6499L12.3889 4.42735Z"
        fill={color}
      />
    </Svg>
  );
};

export default Altitude;
