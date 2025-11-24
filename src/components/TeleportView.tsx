import { Portal } from '@gorhom/portal';
import type { PropsWithChildren } from 'react';
import type { ViewProps } from 'react-native';
import { View } from 'react-native';

interface Props extends PropsWithChildren<ViewProps> {}

const TeleportView = (props: Props) => {
  return (
    <Portal>
      <View {...props}>{props.children}</View>
    </Portal>
  );
};

export default TeleportView;
