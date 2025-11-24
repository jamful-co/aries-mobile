import type { StyleProp, ViewStyle } from 'react-native';
import { G, Path, Rect, Svg } from 'react-native-svg';

interface Props {
  style?: StyleProp<ViewStyle>;
  size?: number;
}

const Peak = ({ style, size = 20 }: Props) => {
  return (
    <Svg style={style} width={size} height={size} viewBox="0 0 20 20" fill="none">
      <Rect width="20" height="20" fill="#F6FAFE" />
      <G>
        <Path
          d="M11.841 5.29739C11.9217 5.23631 12.0352 5.2451 12.1055 5.31787L16.988 10.3711L5.14062 10.3711L11.841 5.29739Z"
          fill="#A8BEE3"
        />
        <Path
          fillRule="evenodd"
          clipRule="evenodd"
          d="M16.636 4.95095C16.7085 4.89396 16.8106 4.89396 16.8831 4.95095L23.8136 10.3968C24.0039 10.5463 24.0568 10.8521 23.9318 11.0797C23.8067 11.3073 23.5511 11.3706 23.3608 11.221L16.7595 17.6138L10.1583 11.221C9.96796 11.3706 9.71233 11.3073 9.58729 11.0797C9.46226 10.8521 9.51518 10.5463 9.70548 10.3968L16.636 4.95095Z"
          fill="#1A4A94"
        />
        <Path
          fillRule="evenodd"
          clipRule="evenodd"
          d="M4.25749 4.91289C4.33511 4.84281 4.45361 4.84435 4.52937 4.91642L12.0392 12.0603C12.2311 12.2335 16.7052 16.178 16.542 16.3818C16.3789 16.5856 15.4789 21.2625 15.287 21.0892L4.39507 21.0892L-2.86269 12.6135C-3.0546 12.7868 -3.34246 12.762 -3.50563 12.5582C-3.6688 12.3544 -3.6455 12.0487 -3.45359 11.8755L4.25749 4.91289Z"
          fill="#022964"
        />
        <Path d="M1.78707 12.6602L9.99992 21.0939L-6.42578 21.0939L1.78707 12.6602Z" fill="#2969FF" />
        <Path d="M18.3735 12.6602L26.747 21.0939L10 21.0939L18.3735 12.6602Z" fill="#2969FF" />
      </G>
    </Svg>
  );
};

export default Peak;
