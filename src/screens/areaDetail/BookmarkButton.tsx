import Touchable from '@components/Touchable';
import Colors from '@constants/Colors';
import Bookmark from '@svgs/Bookmark';
import { sp } from '@utils/index';
import { StyleSheet } from 'react-native';

interface Props {
  isBookmarked: boolean;
  disabled?: boolean;
  onPress: () => void;
}

const BookmarkButton = ({ isBookmarked, disabled, onPress }: Props) => {
  return (
    <Touchable
      style={[styles.button, { backgroundColor: isBookmarked ? Colors.PRIMARY_BLUE : Colors.COOL_GREY_10 }]}
      disabled={disabled}
      onPress={onPress}>
      <Bookmark fill={isBookmarked ? Colors.WHITE : Colors.COOL_GREY_50} stroke={'rgba(0, 0, 0, 0.08)'} />
    </Touchable>
  );
};

const styles = StyleSheet.create({
  button: {
    width: sp(38),
    height: sp(38),
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: sp(20),
  },
});

export default BookmarkButton;
