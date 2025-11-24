import type Colors from '@constants/Colors';
import Bike from '@svgs/Bike';
import Run from '@svgs/Run';
import Walk from '@svgs/Walk';
import Hike from '@svgs/Hike';
import TrailRun from '@svgs/TrailRun';
import MountBike from '@svgs/MountBike';
import { WorkoutType } from '@constants/index';

interface Props {
  type: WorkoutType;
  size?: number;
  color?: Colors;
}

const WorkoutTypeIcon = ({ type, ...restProps }: Props) => {
  switch (type) {
    case WorkoutType.Running:
      return <Run {...restProps} />;

    case WorkoutType.Biking:
      return <Bike {...restProps} />;

    case WorkoutType.Hiking:
      return <Hike {...restProps} />;

    case WorkoutType.TrailRunning:
      return <TrailRun {...restProps} />;

    case WorkoutType.MountainBiking:
      return <MountBike {...restProps} />;

    default:
      return <Walk {...restProps} />;
  }
};

export default WorkoutTypeIcon;
