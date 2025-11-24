import Touchable from '@components/Touchable';
import Colors from '@constants/Colors';
import Fonts from '@constants/Fonts';
import Close from '@svgs/Close';
import { sp } from '@utils/index';
import { tr } from '@utils/intl';
import type { ForwardRefRenderFunction } from 'react';
import { forwardRef, useImperativeHandle, useRef, useState } from 'react';
import { StyleSheet, Text, TextInput, View } from 'react-native';

export interface WorkoutTitleInputMethods {
  getTitle: () => string;
  setFocus: (focus: boolean) => void;
}

interface Props {
  title: string;
}

const maxCharacters = 50;

const WorkoutTitleInput: ForwardRefRenderFunction<WorkoutTitleInputMethods, Props> = (props, ref) => {
  const inputRef = useRef<TextInput>(null);
  const [title, setTitle] = useState(props.title);
  const [focused, setFocused] = useState(false);

  useImperativeHandle(
    ref,
    () => {
      return {
        getTitle: () => title.trim(),
        setFocus: (focus: boolean) => {
          if (focus) {
            inputRef.current?.focus();
          } else {
            inputRef.current?.blur();
          }
        },
      };
    },
    [title],
  );

  const handleClearPress = () => {
    setTitle('');
  };

  const handleFocus = (isFocused: boolean) => () => {
    setFocused(isFocused);
  };

  return (
    <View style={styles.container}>
      <View style={styles.titleWrapper}>
        <Text style={styles.title}>{tr('workout.edit.title')}</Text>

        <Text style={[styles.titleLength, title.length === maxCharacters && styles.errorText]}>
          {tr('workout.edit.title.max.length')} {title.length}/{maxCharacters}
        </Text>
      </View>

      <View style={[styles.inputContainer, focused && styles.inputContinaerFocused]}>
        <TextInput
          ref={inputRef}
          style={[styles.input, focused && styles.inputFocused]}
          value={title}
          maxLength={maxCharacters}
          onChangeText={setTitle}
          onFocus={handleFocus(true)}
          onBlur={handleFocus(false)}
          returnKeyType={'done'}
          underlineColorAndroid={'transparent'}
          cursorColor={Colors.PRIMARY_BLUE}
        />

        {!!title && (
          <Touchable style={styles.clearButton} onPress={handleClearPress}>
            <Close size={sp(18)} color={Colors.COOL_GREY_50} />
          </Touchable>
        )}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginTop: sp(24),
  },

  titleWrapper: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },

  title: {
    ...Fonts.b1B,
    color: Colors.PRIMARY_DARK_BLUE,
  },

  titleLength: {
    ...Fonts.b3M,
    color: Colors.COOL_GREY_80,
  },

  errorText: {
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

export default forwardRef(WorkoutTitleInput);
