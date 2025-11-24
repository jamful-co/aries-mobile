import Colors from '@constants/Colors';
import type { FunctionComponent } from 'react';
import React from 'react';
import type { StyleProp, ViewStyle } from 'react-native';
import Svg, { Path } from 'react-native-svg';

interface Props {
  style?: StyleProp<ViewStyle>;
  size?: number;
  color?: string;
}

const ChevronLeft: FunctionComponent<Props> = ({ style, color = Colors.BLACK, size = 20 }: Props) => {
  return (
    <Svg style={style} width={size} height={size} viewBox="0 0 16 16" fill="none">
      <Path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M4.29289 7.29289C3.90237 7.68342 3.90237 8.31658 4.29289 8.70711L9.54289 13.9571C9.93342 14.3476 10.5666 14.3476 10.9571 13.9571C11.3476 13.5666 11.3476 12.9334 10.9571 12.5429L6.41421 8L10.9571 3.45711C11.3476 3.06658 11.3476 2.43342 10.9571 2.04289C10.5666 1.65237 9.93342 1.65237 9.54289 2.04289L4.29289 7.29289Z"
        fill={color}
      />
    </Svg>
  );
};

export default ChevronLeft;
