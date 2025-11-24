import Colors from '@constants/Colors';
import Svg, { Path } from 'react-native-svg';

interface Props {
  size?: number;
  color?: Colors;
}

const Dashboard = ({ size = 24, color = Colors.PRIMARY_BLUE }: Props) => {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M22.8186 18C22.9378 17.3514 23 16.683 23 16C23 9.92487 18.0751 5 12 5C5.92487 5 1 9.92487 1 16C1 16.683 1.06225 17.3514 1.18138 18H3.63328C3.48071 17.3586 3.4 16.6891 3.4 16C3.4 11.2504 7.25035 7.4 12 7.4C16.7496 7.4 20.6 11.2504 20.6 16C20.6 16.6891 20.5193 17.3586 20.3667 18H22.8186Z"
        fill={color}
      />
      <Path
        d="M10 17C10 18.1046 10.8954 19 12 19C12.6757 19 13.2731 18.6649 13.6352 18.1519L18 11L10.8464 15.366C10.3343 15.7282 10 16.3251 10 17Z"
        fill={color}
      />
    </Svg>
  );
};

export default Dashboard;
