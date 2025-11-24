import Touchable from '@components/Touchable';
import Colors from '@constants/Colors';
import type RouteNames from '@constants/RouteNames';
import type { MainStackScreenProps } from '@navigators/types';
import { useNavigation } from '@react-navigation/native';
import ChevronLeft from '@svgs/ChevronLeft';
import { sp } from '@utils/index';
import { Platform, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

const Header = () => {
  const navigation = useNavigation<MainStackScreenProps<RouteNames.CourseDetail>['navigation']>();
  const insets = useSafeAreaInsets();

  const handleBackPress = () => {
    navigation.goBack();
  };

  return (
    <View
      style={[
        styles.container,
        {
          top: insets.top,
        },
      ]}>
      <Touchable style={styles.iconButton} onPress={handleBackPress}>
        <ChevronLeft size={sp(16)} />
      </Touchable>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    left: 0,
    right: 0,
    paddingVertical: sp(10),
    paddingHorizontal: sp(14),
    flexDirection: 'row',
    justifyContent: 'space-between',
  },

  iconButton: {
    width: sp(38),
    height: sp(38),
    borderRadius: sp(20),
    backgroundColor: Colors.WHITE,
    ...Platform.select({
      ios: {
        shadowOffset: {
          width: 0,
          height: sp(4),
        },
        shadowRadius: sp(8),
        shadowColor: 'rgba(0, 0, 0, 0.15)',
        shadowOpacity: 1,
      },
    }),
    alignItems: 'center',
    justifyContent: 'center',
  },
});

export default Header;
