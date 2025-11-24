import { useEffect } from 'react';
import RNCompassHeading from 'react-native-compass-heading';

interface Props {
  onHeadingChange: (heading: number) => void;
}

const CompassHeading = ({ onHeadingChange }: Props) => {
  useEffect(() => {
    const degreeUpdateRate = 3;

    RNCompassHeading.start(degreeUpdateRate, ({ heading }: { heading: number; accuracy: number }) => {
      onHeadingChange(heading);
    });

    return () => {
      RNCompassHeading.stop();
    };
  }, [onHeadingChange]);

  return null;
};

export default CompassHeading;
