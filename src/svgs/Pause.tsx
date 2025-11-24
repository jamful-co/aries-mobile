import Svg, { Circle, Rect } from 'react-native-svg';

interface Props {
  size?: number;
}

const Pause = ({ size = 90 }: Props) => {
  return (
    <Svg width={size} height={size} viewBox="0 0 90 90" fill="none">
      <Circle cx="45" cy="45" r="36" fill="#2969FF" />
      <Rect x="35" y="33" width="7" height="25" rx="1" fill="white" />
      <Rect x="48" y="33" width="7" height="25" rx="1" fill="white" />
    </Svg>
  );
};

export default Pause;
