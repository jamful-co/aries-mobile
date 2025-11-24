import Touchable from '@components/Touchable';
import Colors from '@constants/Colors';
import { useNavigation } from '@react-navigation/native';
import ChevronLeft from '@svgs/ChevronLeft';
import { sp } from '@utils/index';
import { StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

const Header = () => {
  const insets = useSafeAreaInsets();
  const navigation = useNavigation();

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <View style={styles.content}>
        <Touchable style={styles.closeButton} onPress={navigation.goBack}>
          <ChevronLeft color={Colors.WHITE} size={sp(16)} />
        </Touchable>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    width: '100%',
    backgroundColor: Colors.BLACK,
  },

  content: {
    height: sp(74),
    paddingHorizontal: sp(14),
    paddingLeft: sp(14),
  },

  closeButton: {
    width: sp(38),
    height: sp(38),
    backgroundColor: 'rgba(255, 255, 255, 0.10)',
    borderRadius: sp(100),
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: sp(10),
  },
});

export default Header;
