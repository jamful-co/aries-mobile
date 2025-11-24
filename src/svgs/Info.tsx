import Svg, { Path } from 'react-native-svg';

interface Props {
  size?: number;
}

const Info = ({ size = 24 }: Props) => {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M22 12C22 17.5228 17.5228 22 12 22C6.47715 22 2 17.5228 2 12C2 6.47715 6.47715 2 12 2C17.5228 2 22 6.47715 22 12ZM10.75 7.55555C10.75 6.8652 11.3096 6.30555 12 6.30555H12.0111C12.7015 6.30555 13.2611 6.8652 13.2611 7.55555C13.2611 8.24591 12.7015 8.80555 12.0111 8.80555H12C11.3096 8.80555 10.75 8.24591 10.75 7.55555ZM10.8892 10.8889H13.1114V17.5556H10.8892V10.8889Z"
        fill="#2969FF"
      />
    </Svg>
  );
};

export default Info;
