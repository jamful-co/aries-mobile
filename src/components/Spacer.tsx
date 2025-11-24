import { View } from 'react-native';

interface Props {
  size: number;
  direction?: 'horizontal' | 'vertical';
}

const Spacer = ({ size = 10, direction = 'vertical' }: Props) => {
  return (
    <View
      style={{
        width: direction === 'horizontal' ? size : '100%',
        height: direction === 'vertical' ? size : '100%',
      }}
    />
  );
};

export default Spacer;
