import Touchable from '@components/Touchable';
import Colors from '@constants/Colors';
import Fonts from '@constants/Fonts';
import Close from '@svgs/Close';
import { sp } from '@utils/index';
import { tr } from '@utils/intl';
import type { ForwardRefRenderFunction } from 'react';
import { forwardRef, useEffect, useImperativeHandle, useRef, useState } from 'react';
import { StyleSheet, Text, TextInput, View } from 'react-native';

export interface NicknameMethods {
  getInfo: () => { nickname: string; isValid: boolean };
}

interface Props {
  nickname: string;
  onChange: () => void;
  onValid: (valid: boolean) => void;
}

const Nickname: ForwardRefRenderFunction<NicknameMethods, Props> = (props, ref) => {
  const [nickname, setNickname] = useState(props.nickname);
  const [isValid, setIsValid] = useState<boolean | undefined>(() => {
    return nickname.trim().length > 0;
  });
  const [isFocused, setIsFocused] = useState(false);
  const textInput = useRef<TextInput>(null);

  useImperativeHandle(
    ref,
    () => {
      return {
        getInfo: () => {
          return {
            nickname: nickname.trim(),
            isValid: !!isValid,
          };
        },
      };
    },
    [isValid, nickname],
  );

  useEffect(() => {
    props.onChange();
    props.onValid(nickname.trim().length > 0);
  }, [nickname, props]);

  const handleChangeText = (text: string) => {
    setNickname(text);
    setIsValid(text.trim().length > 0);
  };

  const handleFocusEvent = (focused: boolean) => (): void => {
    setIsFocused(focused);
  };

  const handleClearPress = () => {
    setNickname('');
    setIsValid(false);
  };

  return (
    <View>
      <View style={styles.label}>
        <Text style={styles.labelText}>{tr('profile.nickname')}</Text>
        {!isValid && <Text style={styles.errorMessage}>{tr('profile.nickname.error')}</Text>}
      </View>

      <View style={[styles.inputContainer, isFocused && styles.inputContinaerFocused]}>
        <TextInput
          ref={textInput}
          style={[styles.input, !isValid && { color: Colors.PRIMARY_ORANGE }]}
          value={nickname}
          maxLength={20}
          onBlur={handleFocusEvent(false)}
          onFocus={handleFocusEvent(true)}
          onChangeText={handleChangeText}
          returnKeyType={'done'}
          underlineColorAndroid={'transparent'}
          cursorColor={Colors.PRIMARY_BLUE}
        />

        {!!nickname && (
          <Touchable style={styles.clearButton} hitSlop={20} onPress={handleClearPress}>
            <Close size={sp(18)} color={Colors.COOL_GREY_50} />
          </Touchable>
        )}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  label: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },

  labelText: {
    ...Fonts.b1B,
    color: Colors.PRIMARY_DARK_BLUE,
  },

  errorMessage: {
    ...Fonts.b3B,
    color: Colors.WARNING,
  },

  inputContainer: {
    flexDirection: 'row',
    marginTop: sp(12),
    minHeight: sp(50),
    backgroundColor: Colors.COOL_GREY_10,
    borderRadius: sp(16),
    padding: sp(15),
    borderWidth: sp(2),
    borderColor: Colors.COOL_GREY_10,
    alignItems: 'center',
  },

  inputContinaerFocused: {
    borderWidth: sp(2),
    borderColor: Colors.PRIMARY_BLUE,
  },

  input: {
    flex: 1,
    ...Fonts.b2B,
    color: Colors.PRIMARY_DARK_BLUE,
    padding: 0,
    paddingBottom: sp(2),
  },

  inputFocused: {
    color: Colors.PRIMARY_BLUE,
  },

  clearButton: {
    marginLeft: sp(5),
  },
});

export default forwardRef(Nickname);
