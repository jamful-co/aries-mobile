import Touchable from '@components/Touchable';
import Colors from '@constants/Colors';
import Fonts from '@constants/Fonts';
import { sp } from '@utils/index';
import type { ReactNode } from 'react';
import type { StyleProp, TextStyle, ViewStyle } from 'react-native';
import { StyleSheet, Text, View } from 'react-native';

interface Props {
  /**
   * Title text for the list item.
   */
  title: string;
  /**
   * Style that is passed to Title element.
   */
  titleStyle?: StyleProp<TextStyle>;
  /**
   * Callback which returns a React element to display on the left side.
   */
  renderLeft?: () => ReactNode;
  /**
   * Callback which returns a React element to display on the right side.
   */
  renderRight?: () => ReactNode;
  /**
   * Function to execute on press.
   */
  onPress?: () => void;
  /**
   * Style that is passed to the wrapping element.
   */
  style?: StyleProp<ViewStyle>;
}

const SettingListItem = ({ title, titleStyle, style, renderLeft, renderRight, onPress }: Props) => {
  return (
    <Touchable style={[styles.container, style]} onPress={onPress} disabled={!onPress}>
      <View style={styles.row}>
        {renderLeft?.() ?? null}
        <Text style={[styles.title, { color: Colors.BLACK }, titleStyle]}>{title}</Text>
        {renderRight?.() ?? null}
      </View>
    </Touchable>
  );
};

const styles = StyleSheet.create({
  container: {
    height: sp(56),
    paddingHorizontal: sp(16),
    backgroundColor: Colors.COOL_GREY_10,
  },
  row: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: {
    flex: 1,
    ...Fonts.b2M,
    color: Colors.BLACK,
    marginRight: sp(8),
  },
});

export default SettingListItem;
