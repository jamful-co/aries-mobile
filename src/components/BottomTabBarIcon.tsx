import type Colors from '@constants/Colors';
import Home from '@svgs/Home';
import Location from '@svgs/Location';
import Plan from '@svgs/Plan';
import Settings from '@svgs/Settings';
import type { FunctionComponent } from 'react';
import type { StyleProp, ViewStyle } from 'react-native';

export const IconSet = {
  home: Home,
  settings: Settings,
  location: Location,
  bookmark: Plan,
} as const;

interface Props {
  name: keyof typeof IconSet;
  style?: StyleProp<ViewStyle>;
  size?: number;
  color?: Colors;
}

const BottomTabBarIcon: FunctionComponent<Props> = props => {
  const { name, ...restProps } = props;
  const IconComponent = IconSet[name];
  return <IconComponent {...restProps} />;
};

export default BottomTabBarIcon;
