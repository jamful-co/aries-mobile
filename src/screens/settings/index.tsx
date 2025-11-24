import RouteNames from '@constants/RouteNames';
import type { MainStackScreenProps } from '@navigators/types';
import React, { useRef } from 'react';
import { Platform, ScrollView, Text, View } from 'react-native';
import styles from './styles';
import Touchable from '@components/Touchable';
import SettingsItems from './SettingsItems';
import HealthConnectionCard from './healthConnectionCard';
import ProfileItem from './ProfileItem';
import usePopup from '@hooks/usePopup';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import useAuth from '@hooks/useAuth';
import { useScrollToTop } from '@react-navigation/native';
import { tr } from '@utils/intl';

const SettingsScreen = ({ navigation }: MainStackScreenProps<RouteNames.Settings>) => {
  const insets = useSafeAreaInsets();
  const popup = usePopup();
  const { logout } = useAuth();
  const listRef = useRef<ScrollView>(null);

  useScrollToTop(listRef);

  const handleProfilePress = (): void => {
    navigation.navigate(RouteNames.Profile);
  };

  const handleLogoutPress = (): void => {
    popup.open({
      title: tr('popup.logout.title'),
      message: tr('popup.logout.message'),
      alignButtons: 'vertical',
      buttons: [
        {
          text: tr('popup.button.logout'),
          isActive: true,
          onPress: () => {
            logout();
          },
        },
        {
          text: tr('popup.button.cancel'),
          isActive: false,
        },
      ],
    });
  };

  const renderHealthConnectCard = () => {
    if (Platform.OS === 'android' && Platform.Version < 34) {
      return null;
    }

    return (
      <View style={styles.healthConnectionSection}>
        <HealthConnectionCard />
      </View>
    );
  };

  return (
    <ScrollView
      ref={listRef}
      style={styles.container}
      contentContainerStyle={{
        paddingTop: insets.top,
        paddingBottom: insets.bottom,
      }}
      showsVerticalScrollIndicator={false}>
      {/* 프로필 */}
      <Touchable style={styles.profileSection} onPress={handleProfilePress}>
        <ProfileItem />
      </Touchable>

      {/* 건강 연결 */}
      {renderHealthConnectCard()}

      <View style={styles.dividerLine} />

      {/* 약관들 및 버전 정보 */}
      <SettingsItems />

      <Touchable style={styles.logoutButton} onPress={handleLogoutPress}>
        <Text style={styles.logout}>{tr('label.logout')}</Text>
      </Touchable>
    </ScrollView>
  );
};

export default SettingsScreen;
