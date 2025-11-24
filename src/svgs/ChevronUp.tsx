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

const ChevronDown: FunctionComponent<Props> = ({ style, color = Colors.BLACK, size = 20 }: Props) => {
  return (
    <Svg style={style} width={size} height={size} viewBox="0 0 16 16" fill="none">
      <Path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M8.70711 4.29289C8.31658 3.90237 7.68342 3.90237 7.29289 4.29289L2.04289 9.54289C1.65237 9.93342 1.65237 10.5666 2.04289 10.9571C2.43342 11.3476 3.06658 11.3476 3.45711 10.9571L8 6.41421L12.5429 10.9571C12.9334 11.3476 13.5666 11.3476 13.9571 10.9571C14.3476 10.5666 14.3476 9.93342 13.9571 9.54289L8.70711 4.29289Z"
        fill={color}
      />
    </Svg>
  );
};

export default ChevronDown;
