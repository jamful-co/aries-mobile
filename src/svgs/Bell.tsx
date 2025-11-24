import Colors from '@constants/Colors';
import Svg, { Path } from 'react-native-svg';

interface Props {
  size?: number;
  color?: Colors;
}
const Bell = ({ size = 24, color = Colors.PRIMARY_BLUE }: Props) => {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M13.25 3.25C13.25 2.55964 12.6904 2 12 2C11.3096 2 10.75 2.55964 10.75 3.25V4.12502C7.8972 4.70411 5.75 7.2263 5.75 10.25V13.8715L3.95994 16.5566C3.70423 16.9402 3.68038 17.4334 3.89791 17.8398C4.11543 18.2463 4.53901 18.5 5 18.5H19C19.461 18.5 19.8846 18.2463 20.1021 17.8398C20.3196 17.4334 20.2958 16.9402 20.0401 16.5566L18.25 13.8715V10.25C18.25 7.2263 16.1028 4.70411 13.25 4.12502V3.25ZM12 21.25C13.1046 21.25 14 20.3546 14 19.25H10C10 20.3546 10.8954 21.25 12 21.25Z"
        fill={color}
      />
    </Svg>
  );
};

export default Bell;
