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

const ChevronRight: FunctionComponent<Props> = ({ style, color = Colors.BLACK, size = 20 }: Props) => {
  return (
    <Svg style={style} width={size} height={size} viewBox="0 0 16 16" fill="none">
      <Path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M11.7071 8.70711C12.0976 8.31658 12.0976 7.68342 11.7071 7.29289L6.45711 2.04289C6.06658 1.65237 5.43342 1.65237 5.04289 2.04289C4.65237 2.43342 4.65237 3.06658 5.04289 3.45711L9.58579 8L5.04289 12.5429C4.65237 12.9334 4.65237 13.5666 5.04289 13.9571C5.43342 14.3476 6.06658 14.3476 6.45711 13.9571L11.7071 8.70711Z"
        fill={color}
      />
    </Svg>
  );
};

export default ChevronRight;
