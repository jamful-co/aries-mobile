import Touchable from '@components/Touchable';
import Colors from '@constants/Colors';
import Fonts from '@constants/Fonts';
import { sp } from '@utils/index';
import type { ReactNode } from 'react';
import React, { isValidElement } from 'react';
import type { PressableProps, StyleProp, TextStyle, ViewStyle } from 'react-native';
import { ActivityIndicator, StyleSheet, Text } from 'react-native';

export type ButtonMode = 'outlined' | 'contained' | 'gradational';

export interface ButtonProps extends Omit<PressableProps, 'style'> {
  /**
   * Style for the button container
   */
  style?: StyleProp<ViewStyle>;
  /**
   * Style for the button text
   */
  labelStyle?: StyleProp<TextStyle>;
  /**
   * Whether to show a loading indicator
   */
  isLoading?: boolean;
  /**
   * Make the label text uppercased
   */
  uppercase?: boolean;
  /**
   * Label text or any element of the button.
   */
  children?: string | ReactNode;
}

const Button = ({
  style,
  labelStyle,
  children,
  isLoading = false,
  onPress,
  uppercase = false,
  disabled,
  ...restProps
}: ButtonProps) => {
  return (
    <Touchable
      style={[styles.container, disabled && { backgroundColor: Colors.COOL_GREY_20 }, style]}
      onPress={onPress}
      disabled={isLoading || disabled}
      {...restProps}>
      {isLoading ? (
        <ActivityIndicator size={'small'} color={Colors.WHITE} />
      ) : isValidElement(children) ? (
        children
      ) : (
        <Text
          style={[
            styles.buttonText,
            uppercase && styles.uppercaseLabel,
            disabled && { opacity: 0.4, color: Colors.COOL_GREY_50 },
            labelStyle,
          ]}
          numberOfLines={1}>
          {children}
        </Text>
      )}
    </Touchable>
  );
};

const styles = StyleSheet.create({
  container: {
    height: sp(56),
    alignSelf: 'stretch',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: sp(16),
    backgroundColor: Colors.PRIMARY_BLUE,
  },

  buttonText: {
    ...Fonts.b1B,
    color: Colors.WHITE,
  },

  uppercaseLabel: {
    textTransform: 'uppercase',
  },
});

export default Button;
