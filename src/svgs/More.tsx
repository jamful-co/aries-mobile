import Colors from '@constants/Colors';
import React from 'react';
import { Path, Svg } from 'react-native-svg';

interface Props {
  size?: number;
  color?: Colors;
}

const More = ({ color = Colors.PRIMARY_BLUE, size = 24 }: Props): JSX.Element => {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path
        d="M5 12.5C5 13.8807 3.88071 15 2.5 15C1.11929 15 0 13.8807 0 12.5C0 11.1193 1.11929 10 2.5 10C3.88071 10 5 11.1193 5 12.5Z"
        fill={color}
      />
      <Path
        d="M14.5 12.5C14.5 13.8807 13.3807 15 12 15C10.6193 15 9.5 13.8807 9.5 12.5C9.5 11.1193 10.6193 10 12 10C13.3807 10 14.5 11.1193 14.5 12.5Z"
        fill={color}
      />
      <Path
        d="M24 12.5C24 13.8807 22.8807 15 21.5 15C20.1193 15 19 13.8807 19 12.5C19 11.1193 20.1193 10 21.5 10C22.8807 10 24 11.1193 24 12.5Z"
        fill={color}
      />
    </Svg>
  );
};

export default More;
