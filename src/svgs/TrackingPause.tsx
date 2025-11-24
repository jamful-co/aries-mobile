import type { FunctionComponent } from 'react';
import React from 'react';
import Svg, { Circle, Rect } from 'react-native-svg';

const TrackingPause: FunctionComponent = () => {
  return (
    <Svg width={24} height={24} viewBox="0 0 24 24" fill="none">
      <Circle cx="9" cy="9" r="9" transform="matrix(-1 0 0 1 21 3)" fill="#fff" />
      <Circle cx="12" cy="12" r="12" transform="matrix(-1 0 0 1 24 0)" fill="#fff" fillOpacity="0.5" />
      <Circle cx="12" cy="11.6077" r="6" fill="#FF8058" />
      <Rect x="9.75" y="8.60767" width="1.5" height="6" rx="0.5" fill="#fff" />
      <Rect x="12.75" y="8.60767" width="1.5" height="6" rx="0.5" fill="#fff" />
    </Svg>
  );
};

export default TrackingPause;
