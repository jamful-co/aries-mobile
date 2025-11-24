import Colors from '@constants/Colors';
import styles from '@screens/laboratory/styles';
import type { SwitchProps } from 'react-native';
import { Platform, Switch, Text, View } from 'react-native';
import { useRecoilState } from 'recoil';
import { deviceConfigState } from '@recoils/deviceConfig.recoil';
import { produce } from 'immer';

const LaboratoryScreen = () => {
  const [{ laboratory }, setDeviceConfig] = useRecoilState(deviceConfigState);

  const switchProps: SwitchProps = {
    ...Platform.select({
      ios: {
        trackColor: {
          false: Colors.COOL_GREY_20,
          true: Colors.PRIMARY_BLUE,
        },
        ios_backgroundColor: Colors.COOL_GREY_20,
      },
      android: {
        thumbColor: Colors.WHITE,
        trackColor: {
          false: Colors.COOL_GREY_20,
          true: Colors.PRIMARY_BLUE,
        },
      },
    }),
  };

  return (
    <View style={styles.container}>
      <View style={styles.sectionItem}>
        <View style={styles.scaleToFit}>
          <Text style={styles.itemTitle}>실험실 이용하기</Text>
        </View>

        <Switch
          value={laboratory?.enabled}
          {...switchProps}
          onValueChange={value => {
            setDeviceConfig(
              produce(draft => {
                draft.laboratory.enabled = value;
              }),
            );
          }}
        />
      </View>

      <View style={styles.separator} />
    </View>
  );
};

export default LaboratoryScreen;
