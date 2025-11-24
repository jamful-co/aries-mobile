import type { FunctionComponent } from 'react';
import React from 'react';
import Svg, { Path } from 'react-native-svg';

interface Props {
  color?: string;
}

const KakaoLogo: FunctionComponent<Props> = ({ color = '#371D1E' }) => {
  return (
    <Svg width={20} height={20} viewBox="0 0 20 20" fill="none">
      <Path
        d="M10.001 1.66669C4.93696 1.66669 0.833374 5.02896 0.833374 9.17884C0.833374 11.8787 2.57215 14.2473 5.18218 15.5702C4.99084 16.3116 4.48741 18.2585 4.38709 18.6745C4.26263 19.1906 4.56915 19.1848 4.76977 19.0461C4.92768 18.9364 7.28134 17.2764 8.29749 16.562C8.84921 16.6467 9.41766 16.691 9.99911 16.691C15.0613 16.691 19.1667 13.3287 19.1667 9.17884C19.1667 5.02896 15.0631 1.66669 10.001 1.66669Z"
        fill={color}
      />
    </Svg>
  );
};

export default KakaoLogo;
