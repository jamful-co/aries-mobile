import Svg, { Path } from 'react-native-svg';

interface Props {
  size?: number;
}

const Document = ({ size = 24 }: Props) => {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path
        d="M18.75 22L5.69445 22C5.00409 22 4.44445 21.4404 4.44445 20.75L4.44445 3.25C4.44445 2.55964 5.00409 2 5.69445 2L14.4444 2L20 7.55555L20 20.75C20 21.4404 19.4404 22 18.75 22Z"
        fill="#2969FF"
      />
      <Path d="M14.4443 7.55555V2L19.9999 7.55555H14.4443Z" fill="#F3F4F6" />
      <Path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M16.1112 12.3819H7.77783V10.5069H16.1112V12.3819Z"
        fill="#E9F0FF"
      />
      <Path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M16.1112 16.2708H7.77783V14.3958H16.1112V16.2708Z"
        fill="#E9F0FF"
      />
    </Svg>
  );
};

export default Document;
