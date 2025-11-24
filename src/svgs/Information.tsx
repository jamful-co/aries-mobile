import Svg, { Path } from 'react-native-svg';

interface Props {
  color?: string;
  size?: number;
}

const Information = ({ color = '#525252', size = 24 }: Props) => {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path
        d="M12 23C18.0751 23 23 18.0751 23 12C23 5.92487 18.0751 1 12 1C5.92487 1 1 5.92487 1 12C1 18.0751 5.92487 23 12 23Z"
        fill="black"
        fillOpacity="0.04"
      />
      <Path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M12 7.11523C12.4832 7.11523 12.875 7.50699 12.875 7.99023V8.00023C12.875 8.48348 12.4832 8.87523 12 8.87523C11.5168 8.87523 11.125 8.48348 11.125 8.00023V7.99023C11.125 7.50699 11.5168 7.11523 12 7.11523ZM12 10.1252C12.4832 10.1252 12.875 10.517 12.875 11.0002V17.0002C12.875 17.4835 12.4832 17.8752 12 17.8752C11.5168 17.8752 11.125 17.4835 11.125 17.0002V11.0002C11.125 10.517 11.5168 10.1252 12 10.1252Z"
        fill={color}
      />
    </Svg>
  );
};

export default Information;
