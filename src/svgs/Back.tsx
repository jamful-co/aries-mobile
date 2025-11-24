import type { FunctionComponent } from 'react';
import React from 'react';
import Svg, { Path } from 'react-native-svg';

const Back: FunctionComponent = () => {
  return (
    <Svg width={56} height={56} viewBox="0 0 56 56" fill="none">
      <Path d="M18.2 28H37.7999" stroke="#111827" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      <Path d="M18.2 28L26.6 36.4" stroke="#111827" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      <Path d="M18.2 28L26.6 19.6" stroke="#111827" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </Svg>
  );
};

export default Back;
