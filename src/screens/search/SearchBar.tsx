import Touchable from '@components/Touchable';
import Colors from '@constants/Colors';
import Fonts from '@constants/Fonts';
import type RouteNames from '@constants/RouteNames';
import type { CourseStackScreenProps } from '@navigators/types';
import { useNavigation } from '@react-navigation/native';
import Close from '@svgs/Close';
import Search from '@svgs/Search';
import { sp } from '@utils/index';
import { tr } from '@utils/intl';
import { useRef, useState } from 'react';
import { StyleSheet, Text, TextInput, View } from 'react-native';

interface Props {
  onChangeText: (text: string) => void;
}

const SearchBar = ({ onChangeText }: Props) => {
  const [keyword, setKeyword] = useState('');
  const [isFocused, setInFocused] = useState(false);
  const inputRef = useRef<TextInput>(null);
  const navigation = useNavigation<CourseStackScreenProps<RouteNames.Search>['navigation']>();

  const handleChangeText = (text: string) => {
    setKeyword(text);
    onChangeText(text);
  };

  const handleClearPress = () => {
    inputRef.current?.clear();
    setKeyword('');
    onChangeText('');
  };

  const handleCancelPress = () => {
    navigation.goBack();
  };

  return (
    <View style={styles.container}>
      <View
        style={[
          styles.searchBarContainer,
          {
            borderColor: isFocused ? Colors.PRIMARY_BLUE : 'rgba(41, 105, 255, 0.11)',
          },
        ]}>
        <Search style={styles.icon} />

        <TextInput
          ref={inputRef}
          style={[styles.input]}
          placeholder={tr('search.placeholder')}
          placeholderTextColor={Colors.COOL_GREY_50}
          value={keyword}
          onChangeText={handleChangeText}
          onBlur={() => setInFocused(false)}
          onFocus={() => setInFocused(true)}
          returnKeyType="done"
          cursorColor={Colors.PRIMARY_BLUE}
          autoFocus={true}
        />

        {!!keyword && (
          <Touchable onPress={handleClearPress}>
            <Close size={sp(18)} color={Colors.COOL_GREY_50} />
          </Touchable>
        )}
      </View>

      <Touchable style={styles.cancelButton} onPress={handleCancelPress}>
        <Text style={styles.cancelButtonLabel}>{tr('label.cancel')}</Text>
      </Touchable>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginTop: sp(24),
    marginHorizontal: sp(20),
    flexDirection: 'row',
    alignItems: 'center',
  },

  searchBarContainer: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: sp(11),
    backgroundColor: Colors.COOL_GREY_10,
    borderRadius: sp(16),
    borderWidth: sp(2),
    height: sp(50),
  },

  icon: {
    marginVertical: sp(13),
  },

  input: {
    flex: 1,
    marginLeft: sp(8),
    marginRight: sp(12),
    ...Fonts.b2B,
    lineHeight: undefined,
    color: Colors.PRIMARY_DARK_BLUE,
  },

  cancelButton: {
    marginLeft: sp(17),
  },

  cancelButtonLabel: {
    ...Fonts.b1B,
    color: Colors.PRIMARY_BLUE,
  },
});

export default SearchBar;
