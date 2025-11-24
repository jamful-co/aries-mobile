import type { StyleProp, ViewStyle } from 'react-native';
import Svg, { ClipPath, Defs, G, Path, Rect } from 'react-native-svg';

interface Props {
  style?: StyleProp<ViewStyle>;
  size?: number;
}

const Mountains = ({ style, size = 24 }: Props) => {
  return (
    <Svg style={style} width={size} height={size} viewBox="0 0 24 24" fill="none">
      <G clip-path="url(#clip0_9832_42133)">
        <Rect width="24" height="24" fill="white" />
        <Path
          d="M8.38248 5.25298C8.76523 4.65469 9.63225 4.63495 10.0418 5.21521L19.3174 18.356L-3.38028e-06 18.356L8.38248 5.25298Z"
          fill="#788CAB"
        />
        <Path
          d="M15.6199 7.84859C15.9941 7.19266 16.9325 7.17232 17.3348 7.81141L24.0002 18.4001L9.60009 18.4001L15.6199 7.84859Z"
          fill="#A8BEE3"
        />
      </G>
      <Defs>
        <ClipPath id="clip0_9832_42133">
          <Rect width="24" height="24" fill="white" />
        </ClipPath>
      </Defs>
    </Svg>
  );
};

export default Mountains;
