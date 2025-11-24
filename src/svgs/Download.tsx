import React from 'react';
import Svg, { Path } from 'react-native-svg';

interface Props {
  size?: number;
}

const Download = ({ size = 24 }: Props): JSX.Element => {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M12 2.5C12.5523 2.5 13 2.94772 13 3.5V15.0858L16.2929 11.7929C16.6834 11.4024 17.3166 11.4024 17.7071 11.7929C18.0976 12.1834 18.0976 12.8166 17.7071 13.2071L12.7071 18.2071C12.3166 18.5976 11.6834 18.5976 11.2929 18.2071L6.29289 13.2071C5.90237 12.8166 5.90237 12.1834 6.29289 11.7929C6.68342 11.4024 7.31658 11.4024 7.70711 11.7929L11 15.0858V3.5C11 2.94772 11.4477 2.5 12 2.5ZM3 20.5C3 19.9477 3.44772 19.5 4 19.5H20C20.5523 19.5 21 19.9477 21 20.5C21 21.0523 20.5523 21.5 20 21.5H4C3.44772 21.5 3 21.0523 3 20.5Z"
        fill="#2969FF"
      />
    </Svg>
  );
};

export default Download;
