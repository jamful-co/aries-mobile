import type { StyleProp, ViewStyle } from 'react-native';
import Svg, { Path } from 'react-native-svg';

interface Props {
  size?: number;
  backgroundColor?: string;
  color?: string;
  style?: StyleProp<ViewStyle>;
}

const Stop = ({ size = 24, backgroundColor = '#2969FF', color = '#F6FAFE', style }: Props) => {
  return (
    <Svg style={style} width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path
        d="M23.5 12C23.5 5.64873 18.3513 0.5 12 0.5C5.64873 0.5 0.5 5.64873 0.5 12C0.5 18.3513 5.64873 23.5 12 23.5C18.3513 23.5 23.5 18.3513 23.5 12Z"
        fill={backgroundColor}
      />
      <Path
        d="M23.5 12C23.5 5.64873 18.3513 0.5 12 0.5C5.64873 0.5 0.5 5.64873 0.5 12C0.5 18.3513 5.64873 23.5 12 23.5C18.3513 23.5 23.5 18.3513 23.5 12Z"
        fill={backgroundColor}
      />
      <Path
        d="M8.08984 15.4502C8.08984 15.7042 8.29579 15.9102 8.54984 15.9102H15.4498C15.7039 15.9102 15.9098 15.7042 15.9098 15.4502V8.55016C15.9098 8.29611 15.7039 8.09016 15.4498 8.09016H8.54984C8.29579 8.09016 8.08984 8.29611 8.08984 8.55016V15.4502Z"
        fill={color}
      />
    </Svg>
  );
};

export default Stop;
