import Colors from '@constants/Colors';
import type { FunctionComponent } from 'react';
import React from 'react';
import Svg, { Circle, Path } from 'react-native-svg';

interface IProps {
  checked?: boolean;
}

const CircleCheckBox: FunctionComponent<IProps> = ({ checked = false }: IProps): JSX.Element => {
  const bgColor = checked ? Colors.PRIMARY_BLUE : Colors.COOL_GREY_20;
  const iconColor = checked ? Colors.WHITE : Colors.COOL_GREY_50;

  return (
    <Svg width={24} height={24} fill="none">
      <Circle cx="12" cy="12" r="12" fill={bgColor} />
      <Path
        stroke={iconColor}
        d="M7.33325 12L10.6666 15.3333L17.3333 8.66663"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
};

export default CircleCheckBox;
