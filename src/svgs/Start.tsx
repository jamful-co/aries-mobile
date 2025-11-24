import Svg, { Path } from 'react-native-svg';

interface Props {
  size?: number;
  backgroundColor?: string;
  color?: string;
}

const Start = ({ size = 24, backgroundColor = 'white', color = '#2969FF' }: Props) => {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path
        d="M23.5 12C23.5 18.3513 18.3513 23.5 12 23.5C5.64873 23.5 0.5 18.3513 0.5 12C0.5 5.64873 5.64873 0.5 12 0.5C18.3513 0.5 23.5 5.64873 23.5 12Z"
        fill={backgroundColor}
      />
      <Path
        d="M16.9516 11.7233C17.1646 11.8462 17.1646 12.1536 16.9516 12.2765L9.76411 16.4263C9.55114 16.5492 9.28494 16.3955 9.28494 16.1496L9.28494 7.85019C9.28494 7.60429 9.55114 7.45059 9.76411 7.57355L16.9516 11.7233Z"
        fill={color}
      />
    </Svg>
  );
};

export default Start;
