import Touchable from '@components/Touchable';
import Colors from '@constants/Colors';
import Fonts from '@constants/Fonts';
import { sp } from '@utils/index';
import { tr } from '@utils/intl';
import type { ForwardRefRenderFunction } from 'react';
import React, { forwardRef, useEffect, useImperativeHandle, useRef, useState } from 'react';
import { Platform, StyleSheet, Text, TextInput, View } from 'react-native';
import validator from 'validator';

interface Props {
  type: 'age' | 'weight';
  text: string;
  disabled?: boolean;
  onChangeText: (text: string) => void;
  onValidationError: (message: string) => void;
}

export interface BodyInfoTextInputMethods {
  focus: () => void;
}

const BodyInfoTextInput: ForwardRefRenderFunction<BodyInfoTextInputMethods, Props> = (
  { type, text, disabled, onChangeText, onValidationError },
  ref,
): JSX.Element => {
  const textInput = useRef<TextInput>(null);

  const [isFocused, setIsFocused] = useState<boolean>(false);
  const [isValid, setIsValid] = useState<boolean>(false);

  useImperativeHandle(
    ref,
    () => {
      return {
        focus: () => {
          textInput.current?.focus();
        },
      };
    },
    [],
  );

  const min = type === 'age' ? 14 : 0;
  const max = type === 'age' ? 200 : 300;

  useEffect(() => {
    if (!text) {
      onValidationError('');
      setIsValid(true);
      return;
    }

    if (type === 'weight' && !validator.isFloat(text)) {
      onValidationError(tr('error.validation.weight'));
      setIsValid(false);
      return;
    }

    const num = Number(text);

    if (num < min) {
      onValidationError(
        type === 'age' ? tr('error.validation.age.min', { min }) : tr('error.validation.weight.min', { min }),
      );
      setIsValid(false);
      return;
    }

    if (num > max) {
      onValidationError(
        type === 'age' ? tr('error.validation.age.max', { max }) : tr('error.validation.weight.max', { max }),
      );
      setIsValid(false);
      return;
    }

    setIsValid(true);
    onValidationError('');
  }, [max, min, onValidationError, type, text]);

  const handlePress = (): void => {
    textInput.current?.focus();
  };

  const handleFocusEvent = (focused: boolean) => (): void => {
    setIsFocused(focused);
  };

  const handleChangeText = (val: string): void => {
    onChangeText(val);
  };

  return (
    <Touchable
      disabled={disabled}
      activeOpacity={1}
      style={[styles.container, isFocused && { borderColor: Colors.PRIMARY_BLUE }]}
      onPress={handlePress}>
      <Text style={[styles.inputLabel, { color: isFocused ? Colors.PRIMARY_BLUE : Colors.PRIMARY_DARK_BLUE }]}>
        {type === 'age' ? tr('label.age') : tr('label.weight')}
      </Text>

      <View style={styles.inputWrapper}>
        <TextInput
          ref={textInput}
          style={[styles.textInput, !isValid && { color: Colors.PRIMARY_ORANGE }]}
          keyboardType={type === 'age' ? 'number-pad' : 'decimal-pad'}
          returnKeyType={'done'}
          onBlur={handleFocusEvent(false)}
          onFocus={handleFocusEvent(true)}
          onChangeText={handleChangeText}
          value={text}
          maxLength={type === 'age' ? 3 : 6}
        />
        <Text
          style={[
            styles.inputLabel,
            {
              color: !isValid ? Colors.PRIMARY_ORANGE : isFocused || !!text ? Colors.PRIMARY_BLUE : Colors.COOL_GREY_50,
            },
          ]}>
          {type === 'age' ? tr('label.unit.age') : tr('label.unit.weight')}
        </Text>
      </View>
    </Touchable>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: sp(20),
    width: sp(327),
    height: sp(62),
    borderWidth: sp(2),
    borderRadius: sp(16),
    borderColor: 'transparent',
    backgroundColor: Colors.COOL_GREY_10,
  },

  inputLabel: {
    ...Fonts.b1B,
  },

  inputWrapper: {
    flexDirection: 'row',
    alignItems: Platform.OS === 'ios' ? 'flex-end' : 'center',
  },

  textInput: {
    ...Fonts.h5,
    color: Colors.PRIMARY_BLUE,
    marginRight: sp(3),
    padding: 0,
  },
});

export default forwardRef(BodyInfoTextInput);
