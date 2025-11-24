import Colors from '@constants/Colors';
import Fonts from '@constants/Fonts';
import { sp } from '@utils/index';
import type { ComponentPropsWithRef, ReactNode } from 'react';
import type { StyleProp, TextStyle, ViewStyle } from 'react-native';
import { StyleSheet, Text, View } from 'react-native';

export interface Props extends ComponentPropsWithRef<typeof View> {
  /**
   * Style that is passed to the container element
   */
  style?: StyleProp<ViewStyle>;
  /**
   * Style that is passed to the list element
   */
  listStyle?: StyleProp<ViewStyle>;
  /**
   * Title text for the list.
   */
  title?: string;
  /**
   * Description text for the list.
   */
  description?: string;
  /**
   * Style that is passed to Title element
   */
  titleStyle?: StyleProp<TextStyle>;
  /**
   * Content of the list
   */
  children: ReactNode;
}

const SettingList = ({ title, description, children, style, listStyle, titleStyle }: Props) => {
  return (
    <View style={style}>
      {!!title && (
        <Text
          style={[
            styles.title,
            {
              color: 'black',
            },
            titleStyle,
          ]}>
          {title}
        </Text>
      )}
      <View
        style={[
          styles.wrapper,
          {
            backgroundColor: 'white',
          },
          listStyle,
        ]}>
        {children}
      </View>
      {!!description && <Text style={styles.description}>{description}</Text>}
    </View>
  );
};

const styles = StyleSheet.create({
  wrapper: {
    overflow: 'hidden',
    borderRadius: sp(12),
  },
  title: {
    ...Fonts.b2R,
    color: Colors.PRIMARY_DARK_BLUE,
    paddingLeft: sp(16),
    paddingBottom: sp(10),
  },
  description: {
    ...Fonts.b3R,
    color: Colors.BLACK,
    marginTop: sp(5),
    marginHorizontal: sp(16),
  },
});

export default SettingList;
