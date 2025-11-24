import Touchable from '@components/Touchable';
import Colors from '@constants/Colors';
import Fonts from '@constants/Fonts';
import type RouteNames from '@constants/RouteNames';
import type { MainStackScreenProps } from '@navigators/types';
import { useNavigation } from '@react-navigation/native';
import { Close } from '@svgs/index';
import { sp } from '@utils/index';
import { tr } from '@utils/intl';
import { StyleSheet, Text, View } from 'react-native';

const Header = () => {
  const navigation = useNavigation<MainStackScreenProps<RouteNames.LimitedLibary>['navigation']>();

  return (
    <View style={styles.container}>
      <View style={styles.buttonContainer} />

      <Text style={styles.title}>{tr('label.all.photo')}</Text>

      <Touchable style={styles.buttonContainer} onPress={navigation.goBack}>
        <Close color={Colors.BLACK} size={sp(24)} />
      </Touchable>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    width: '100%',
    height: sp(56),
    paddingHorizontal: sp(8),
    backgroundColor: Colors.WHITE,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },

  title: {
    ...Fonts.b1B,
    color: Colors.BLACK,
    textAlign: 'center',
  },

  buttonContainer: {
    width: sp(40),
    height: sp(40),
    alignItems: 'center',
    justifyContent: 'center',
  },
});

export default Header;
