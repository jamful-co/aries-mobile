import Colors from '@constants/Colors';
import Svg, { Path } from 'react-native-svg';

interface Props {
  size?: number;
  fill?: string; // color
  stroke?: string; // color
}

const Bookmark = ({ size = 24, fill = Colors.PRIMARY_BLUE, stroke = Colors.WHITE }: Props) => {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path
        d="M8.4 4.5C9.78304 4.5 11.0446 5.01342 12 5.85777C12.9554 5.01342 14.217 4.5 15.6 4.5C18.5823 4.5 21 6.88741 21 9.83236C21 16.3654 14.9957 19.4359 12.7956 20.3417C12.2831 20.5528 11.7169 20.5528 11.2044 20.3417C9.00431 19.4359 3 16.3654 3 9.83232C3 6.88736 5.41766 4.5 8.4 4.5Z"
        fill={fill}
      />
      <Path
        d="M11.6689 6.23242L12 6.52507L12.3311 6.23242C13.1981 5.46622 14.3428 5 15.6 5C18.3122 5 20.5 7.16947 20.5 9.83236C20.5 12.9276 19.0831 15.2056 17.3774 16.8358C15.6643 18.4731 13.6766 19.4383 12.6052 19.8794L12.7956 20.3417L12.6052 19.8794C12.2147 20.0402 11.7853 20.0402 11.3948 19.8794C10.3235 19.4383 8.33569 18.473 6.62263 16.8358C4.91692 15.2055 3.5 12.9275 3.5 9.83232C3.5 7.16943 5.68784 5 8.4 5C9.65717 5 10.8019 5.46622 11.6689 6.23242Z"
        stroke={stroke}
        strokeWidth={1.5}
      />
    </Svg>
  );
};

export default Bookmark;
