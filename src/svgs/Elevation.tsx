import Colors from '@constants/Colors';
import type { StyleProp, ViewStyle } from 'react-native';
import Svg, { Path } from 'react-native-svg';

interface Props {
  style?: StyleProp<ViewStyle>;
  size?: number;
  color?: Colors;
}

const Elevation = ({ style, size = 24, color = Colors.PRIMARY_BLUE }: Props) => {
  return (
    <Svg style={style} width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M12 20C16.4183 20 20 16.4183 20 12C20 7.58172 16.4183 4 12 4C7.58172 4 4 7.58172 4 12C4 16.4183 7.58172 20 12 20ZM22 12C22 17.5228 17.5228 22 12 22C6.47715 22 2 17.5228 2 12C2 6.47715 6.47715 2 12 2C17.5228 2 22 6.47715 22 12Z"
        fill={color}
      />
      <Path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M9.75 9C9.75 8.58579 10.0858 8.25 10.5 8.25H15C15.4142 8.25 15.75 8.58579 15.75 9V13.5C15.75 13.9142 15.4142 14.25 15 14.25C14.5858 14.25 14.25 13.9142 14.25 13.5V10.8011C13.9902 11.0593 13.7015 11.3466 13.3943 11.6527C12.1829 12.8595 10.6851 14.3573 9.53449 15.5261C9.24391 15.8213 8.76905 15.8251 8.47386 15.5345C8.17867 15.2439 8.17493 14.7691 8.46551 14.4739C9.62148 13.2995 11.1236 11.7974 12.3356 10.59C12.6382 10.2885 12.9229 10.0053 13.1797 9.75H10.5C10.0858 9.75 9.75 9.41421 9.75 9Z"
        fill={color}
      />
    </Svg>
  );
};

export default Elevation;
