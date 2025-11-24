import Svg, { G, Mask, Path } from 'react-native-svg';

interface Props {
  size?: number;
}

const ProcessingActivity = ({ size = 24 }: Props) => {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Mask id="mask0_3729_16931" maskUnits="userSpaceOnUse" x="2" y="3" width="20" height="19">
        <Path
          d="M18 10H22V3H2V22H11.0107V18.9427H13.0022V22H17.0607L14.8242 18.4102L16.5195 17.3477L19.4289 22H22V17.9896L17.7891 15.9414L18.6641 14.1406L22 15.7547V12H18V10Z"
          fill="white"
        />
      </Mask>
      <G mask="url(#mask0_3729_16931)">
        <Path
          fillRule="evenodd"
          clipRule="evenodd"
          d="M12 19C15.866 19 19 15.866 19 12C19 8.13401 15.866 5 12 5C8.13401 5 5 8.13401 5 12C5 15.866 8.13401 19 12 19ZM12 21C16.9706 21 21 16.9706 21 12C21 7.02944 16.9706 3 12 3C7.02944 3 3 7.02944 3 12C3 16.9706 7.02944 21 12 21Z"
          fill="#2969FF"
        />
      </G>
      <Path d="M14 10H21V3L14 10Z" fill="#2969FF" />
    </Svg>
  );
};

export default ProcessingActivity;
