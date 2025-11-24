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
        d="M7.29289 11.7071C7.68342 12.0976 8.31658 12.0976 8.70711 11.7071L13.9571 6.45711C14.3476 6.06658 14.3476 5.43342 13.9571 5.04289C13.5666 4.65237 12.9334 4.65237 12.5429 5.04289L8 9.58579L3.45711 5.04289C3.06658 4.65237 2.43342 4.65237 2.04289 5.04289C1.65237 5.43342 1.65237 6.06658 2.04289 6.45711L7.29289 11.7071Z"
        fill={color}
      />
    </Svg>
  );
};

export default ChevronDown;
