import Colors from '@constants/Colors';
import type { StyleProp, ViewStyle } from 'react-native';
import Svg, { Path } from 'react-native-svg';

interface Props {
  style?: StyleProp<ViewStyle>;
  size?: number;
  color?: Colors;
}

const Search = ({ style, size = 24, color = Colors.PRIMARY_BLUE }: Props) => {
  return (
    <Svg style={style} width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M16 10.5C16 12.9853 13.9853 15 11.5 15C9.01472 15 7 12.9853 7 10.5C7 8.01472 9.01472 6 11.5 6C13.9853 6 16 8.01472 16 10.5ZM15.3234 15.7571C14.2505 16.5388 12.9291 17 11.5 17C7.91015 17 5 14.0899 5 10.5C5 6.91015 7.91015 4 11.5 4C15.0899 4 18 6.91015 18 10.5C18 11.9615 17.5176 13.3104 16.7034 14.3961L19.6886 17.2544C20.073 17.6225 20.1061 18.2546 19.7625 18.6664C19.419 19.0782 18.8289 19.1136 18.4445 18.7456L15.3234 15.7571Z"
        fill={color}
      />
    </Svg>
  );
};

export default Search;
