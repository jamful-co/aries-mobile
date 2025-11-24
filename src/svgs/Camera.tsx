import Colors from '@constants/Colors';
import React from 'react';
import Svg, { Path } from 'react-native-svg';

interface Props {
  fillColor?: string;
  storkeColor?: string;
  opacity?: number;
  size?: number;
}

const Camera = ({ fillColor = Colors.COOL_GREY_20, storkeColor = Colors.COOL_GREY_50, size = 24 }: Props) => {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path
        d="M1 7.07246C1 4.27102 3.20988 2 5.9359 2H18.0641C20.7901 2 23 4.27102 23 7.07246V16.9275C23 19.729 20.7901 22 18.0641 22H5.9359C3.20988 22 1 19.729 1 16.9275V7.07246Z"
        fill={fillColor}
      />
      <Path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M12 14.8788C13.5899 14.8788 14.8788 13.5899 14.8788 12C14.8788 10.4101 13.5899 9.12121 12 9.12121C10.4101 9.12121 9.12121 10.4101 9.12121 12C9.12121 13.5899 10.4101 14.8788 12 14.8788ZM12 17C14.7614 17 17 14.7614 17 12C17 9.23858 14.7614 7 12 7C9.23858 7 7 9.23858 7 12C7 14.7614 9.23858 17 12 17Z"
        fill={storkeColor}
      />
      <Path
        d="M20 7C20 7.55228 19.3284 8 18.5 8C17.6716 8 17 7.55228 17 7C17 6.44772 17.6716 6 18.5 6C19.3284 6 20 6.44772 20 7Z"
        fill={storkeColor}
      />
    </Svg>
  );
};

export default Camera;
