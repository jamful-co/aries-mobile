import Touchable from '@components/Touchable';
import Colors from '@constants/Colors';
import { formatBytes, sp } from '@utils/index';
import React, { useCallback, useEffect, useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import DeviceInfo from 'react-native-device-info';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useClipboard } from '@react-native-clipboard/clipboard';
import useAuth from '@hooks/useAuth';
import { OneSignal } from 'react-native-onesignal';

interface DeviceInfoItem {
  key: string;
  value: string;
  clipboard?: boolean;
}

const DeviceInfoScreen = (): JSX.Element => {
  const insets = useSafeAreaInsets();
  const [deviceInfo, setDeviceInfo] = useState<DeviceInfoItem[]>([]);
  const [, setString] = useClipboard();
  const { token } = useAuth();

  const generateDeviceInfo = useCallback(async (): Promise<void> => {
    const defaultDeviceInfo = [
      { key: 'Device Name', value: DeviceInfo.getDeviceNameSync() },
      { key: 'Manufacturer', value: DeviceInfo.getManufacturerSync() },
      { key: 'Brand', value: DeviceInfo.getBrand() },
      { key: 'Model', value: DeviceInfo.getModel() },
      { key: 'OS', value: DeviceInfo.getSystemName() },
      { key: 'OS Version', value: DeviceInfo.getSystemVersion() },
      { key: 'App Version', value: DeviceInfo.getReadableVersion() },
      { key: 'Is tablet?', value: DeviceInfo.isTablet() ? 'Yes' : 'No' },
      {
        key: 'Access Token',
        value: token?.accessToken ?? '',
        clipboard: true,
      },
    ];

    try {
      const [totalDiskStorage, freeDiskStorage, totalMemory, usedMemory, installReferrer, isEmulator, pushToken] =
        await Promise.all([
          DeviceInfo.getTotalDiskCapacity(),
          DeviceInfo.getFreeDiskStorage(),
          DeviceInfo.getTotalMemory(),
          DeviceInfo.getUsedMemory(),
          DeviceInfo.getInstallReferrer(),
          DeviceInfo.isEmulator(),
          OneSignal.User.pushSubscription.getTokenAsync(),
        ]);

      setDeviceInfo(
        defaultDeviceInfo.concat([
          { key: 'Is emulator?', value: isEmulator ? 'Yes' : 'No' },
          { key: 'Install Referrer', value: installReferrer },
          {
            key: `Disk Usage (${formatBytes(totalDiskStorage - freeDiskStorage)}/${formatBytes(totalDiskStorage)})`,
            value: `${(((totalDiskStorage - freeDiskStorage) / totalDiskStorage) * 100).toFixed(1)}% used`,
          },
          {
            key: `Memory Usage (${formatBytes(usedMemory)}/${formatBytes(totalMemory)})`,
            value: `${((usedMemory / totalMemory) * 100).toFixed(1)}% used`,
          },
          {
            key: 'Push Token',
            value: pushToken || '',
            clipboard: true,
          },
        ]),
      );
    } catch (e) {
      setDeviceInfo(defaultDeviceInfo);
    }
  }, [token?.accessToken]);

  useEffect(() => {
    generateDeviceInfo();
  }, [generateDeviceInfo]);

  const handleCopyPress = (text: string) => () => {
    setString(text);
  };

  const renderListItem = (info: DeviceInfoItem): JSX.Element => (
    <View key={`${info.key}`} style={styles.listItem}>
      <Text>{info.key}</Text>
      <Text style={styles.listItemValue} numberOfLines={1}>
        {info.value}
      </Text>
      {info.clipboard && (
        <Touchable style={styles.copyButton} onPress={handleCopyPress(info.value)}>
          <Text>Copy</Text>
        </Touchable>
      )}
    </View>
  );

  return (
    <ScrollView contentContainerStyle={{ paddingBottom: insets.bottom }}>{deviceInfo.map(renderListItem)}</ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingLeft: sp(20),
  },
  listItem: {
    flexDirection: 'row',
    height: sp(48),
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingLeft: sp(20),
    paddingRight: sp(20),
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: Colors.BLACK,
  },
  listItemValue: {
    flex: 1,
    textAlign: 'right',
    marginHorizontal: sp(10),
  },
  copyButton: {
    padding: sp(5),
    borderRadius: sp(5),
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: Colors.BLACK,
  },
});

export default DeviceInfoScreen;
