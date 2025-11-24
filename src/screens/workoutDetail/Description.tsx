import Touchable from '@components/Touchable';
import Colors from '@constants/Colors';
import Fonts from '@constants/Fonts';
import { tr } from '@utils/intl';
import { useState } from 'react';
import type { NativeSyntheticEvent, StyleProp, TextLayoutEventData, TextStyle, ViewStyle } from 'react-native';
import { StyleSheet, Text, View } from 'react-native';

interface Props {
  text: string;
  style?: StyleProp<ViewStyle>;
  textStyle?: StyleProp<TextStyle>;
}

const maxNumberOfLines = 2;

const Description = ({ text, style, textStyle }: Props) => {
  const [isShowFullText, setIsShowFullText] = useState(false);
  const [showToggleButton, setShowToggleButton] = useState(false);

  const handleTextLayout = ({ nativeEvent }: NativeSyntheticEvent<TextLayoutEventData>) => {
    setShowToggleButton(nativeEvent.lines.length >= maxNumberOfLines);
  };

  const handleTogglePress = () => {
    setIsShowFullText(prev => !prev);
  };

  return (
    <View style={style}>
      <Text
        style={[styles.text, textStyle]}
        onTextLayout={handleTextLayout}
        numberOfLines={isShowFullText ? undefined : maxNumberOfLines}>
        {text}
      </Text>

      {!isShowFullText && showToggleButton && (
        <Touchable onPress={handleTogglePress}>
          <Text style={styles.showMore}>{tr('label.show.more')}</Text>
        </Touchable>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  text: {
    ...Fonts.b1R,
    color: Colors.PRIMARY_DARK_BLUE,
  },

  showMore: {
    ...Fonts.b2B,
    color: Colors.COOL_GREY_80,
  },
});

export default Description;
