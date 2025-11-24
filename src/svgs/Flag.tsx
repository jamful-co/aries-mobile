import type { StyleProp, ViewStyle } from 'react-native';
import Svg, { Path, Rect } from 'react-native-svg';

interface Props {
  style?: StyleProp<ViewStyle>;
  size?: number;
}

const Flag = ({ style, size = 24 }: Props) => {
  return (
    <Svg style={style} width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Rect width="24" height="24" fill="white" />
      <Path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M5 3V1.5H3V22H5V15H19.7586C20.7386 15 21.2294 13.8152 20.5364 13.1222L16.4142 9L20.5364 4.87782C21.2294 4.18485 20.7386 3 19.7586 3H5Z"
        fill="#A8BEE3"
      />
    </Svg>
  );
};

export default Flag;
