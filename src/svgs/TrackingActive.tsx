import type { FunctionComponent } from 'react';
import React from 'react';
import Svg, { Circle } from 'react-native-svg';

interface Props {
  color?: string;
}

const TrackingActive: FunctionComponent<Props> = ({ color = '#2DD4BF' }: Props) => {
  return (
    <Svg width={24} height={24} viewBox="0 0 24 24" fill="none">
      <Circle cx="9" cy="9" r="9" transform="matrix(-1 0 0 1 21 3)" fill="#fff" />
      <Circle cx="12" cy="12" r="12" transform="matrix(-1 0 0 1 24 0)" fill="#fff" fillOpacity="0.5" />
      <Circle cx="12" cy="12" r="6" fill={color} />
    </Svg>
  );
};

export default TrackingActive;
