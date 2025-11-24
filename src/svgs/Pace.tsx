import Colors from '@constants/Colors';
import Svg, { Path } from 'react-native-svg';

interface Props {
  size?: number;
  color?: Colors;
}

const Pace = ({ size = 24, color = Colors.PRIMARY_BLUE }: Props) => {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path
        d="M10 12.25C10 13.2165 10.7835 14 11.75 14C12.3412 14 12.864 13.7068 13.1808 13.2579L17 7L10.7406 10.8203C10.2925 11.1372 10 11.6594 10 12.25Z"
        fill={color}
      />
      <Path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M12 2C11.4477 2 11 2.44772 11 3C11 3.55228 11.4477 4 12 4C16.4183 4 20 7.58172 20 12C20 16.4183 16.4183 20 12 20C11.3012 20 10.6234 19.9104 9.97737 19.7421L9.40222 21.6593C10.2306 21.8815 11.1015 22 12 22C17.5228 22 22 17.5228 22 12C22 6.47715 17.5228 2 12 2ZM6.71312 20.4897L7.86898 18.8523C7.0272 18.3437 6.2867 17.6844 5.68489 16.9117L4.10612 18.1397C4.8289 19.0676 5.71172 19.8648 6.71312 20.4897ZM2.6526 15.5609L4.52208 14.8487C4.18475 13.9637 4 13.0034 4 12C4 11.4477 3.55228 11 3 11C2.44772 11 2 11.4477 2 12C2 13.2543 2.23093 14.4547 2.6526 15.5609Z"
        fill={color}
      />
    </Svg>
  );
};

export default Pace;
