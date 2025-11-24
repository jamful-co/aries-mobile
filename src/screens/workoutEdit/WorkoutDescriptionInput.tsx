import Colors from '@constants/Colors';
import Fonts from '@constants/Fonts';
import { sp } from '@utils/index';
import { tr } from '@utils/intl';
import type { ForwardRefRenderFunction } from 'react';
import { forwardRef, useImperativeHandle, useRef, useState } from 'react';
import { StyleSheet, Text, TextInput, View } from 'react-native';

export interface WorkoutDescriptionInputMethods {
  getDescription: () => string;
  setFocus: (focus: boolean) => void;
}

interface Props {
  description: string;
}

const WorkoutDescriptionInput: ForwardRefRenderFunction<WorkoutDescriptionInputMethods, Props> = (props, ref) => {
  const inputRef = useRef<TextInput>(null);
  const [desciption, setDescription] = useState(props.description);
  const [focused, setFocused] = useState(false);

  useImperativeHandle(
    ref,
    () => {
      return {
        getDescription: () => desciption.trim(),
        setFocus: (focus: boolean) => {
          if (focus) {
            inputRef.current?.focus();
          } else {
            inputRef.current?.blur();
          }
        },
      };
    },
    [desciption],
  );

  const handleFocus = (isFocused: boolean) => () => {
    setFocused(isFocused);
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>{tr('workout.edit.desc')}</Text>

      <View style={[styles.inputContainer, focused && styles.inputContinaerFocused]}>
        <TextInput
          ref={inputRef}
          style={[styles.input, focused && styles.inputFocused]}
          value={desciption}
          onChangeText={setDescription}
          multiline={true}
          onFocus={handleFocus(true)}
          onBlur={handleFocus(false)}
          underlineColorAndroid={'transparent'}
          cursorColor={Colors.PRIMARY_BLUE}
        />
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginTop: sp(24),
  },

  title: {
    ...Fonts.b1B,
    color: Colors.PRIMARY_DARK_BLUE,
  },

  titleLength: {
    ...Fonts.b3M,
    color: Colors.COOL_GREY_80,
  },

  inputContainer: {
    marginTop: sp(12),
    height: sp(90),
    backgroundColor: Colors.COOL_GREY_10,
    borderRadius: sp(16),
    padding: sp(15),
    borderWidth: sp(2),
    borderColor: Colors.COOL_GREY_10,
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
    margin: 0,
  },

  inputFocused: {
    color: Colors.PRIMARY_BLUE,
  },
});

export default forwardRef(WorkoutDescriptionInput);
