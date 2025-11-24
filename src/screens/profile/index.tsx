import Button from '@components/Button';
import type { BodyInfoFormMethods } from '@components/bodyInfoForm';
import BodyInfoForm from '@components/bodyInfoForm';
import type RouteNames from '@constants/RouteNames';
import usePopup from '@hooks/usePopup';
import type { MainStackScreenProps } from '@navigators/types';
import type { EventArg } from '@react-navigation/native';
import { useNavigation } from '@react-navigation/native';
import React, { useCallback, useEffect, useRef, useState } from 'react';
import { View, Text, Keyboard } from 'react-native';
import styles from './styles';
import DeleteAccountButton from './DeleteAccountButton';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import NavigationUtil from '@utils/NavigationUtil';
import UserAPI from '@apis/UserAPI';
import useMeQuery from '@hooks/useMeQuery';
import ProfileImage from '@components/ProfileImage';
import { sp } from '@utils/index';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Touchable from '@components/Touchable';
import Pencil from '@svgs/Pencil';
import type { OptionSheetMethods } from '@screens/profile/OptionSheet';
import OptionSheet from '@screens/profile/OptionSheet';
import type { NicknameMethods } from '@screens/profile/Nickname';
import Nickname from '@screens/profile/Nickname';
import { KeyboardAwareScrollView } from 'react-native-keyboard-controller';
import { queries } from '@queries/index';
import { tr } from '@utils/intl';

const ProfileScreen = () => {
  const insets = useSafeAreaInsets();
  const navigation = useNavigation<MainStackScreenProps<RouteNames.Profile>['navigation']>();
  const queryClient = useQueryClient();
  const isSavePressed = useRef<boolean>(false);

  const popup = usePopup();

  const sheetRef = useRef<OptionSheetMethods>(null);
  const nicknameRef = useRef<NicknameMethods>(null);
  const bodyInfoFormRef = useRef<BodyInfoFormMethods>(null);

  const [hasEditedInfo, setHasEditedInfo] = useState<boolean>(false);

  const user = useMeQuery();

  const nickname = user?.nickname || '';
  const email = user?.email || '';
  const age = user?.age || 0;
  const weight = user?.weight || 0;
  const gender = user?.gender || 'u';

  const [isBodyInfoValid, setIsBodyInfoValid] = useState<boolean>(true);
  const [isNicknameValid, setIsNicknameValid] = useState<boolean>(true);

  const mutation = useMutation({
    mutationKey: ['update-user'],
    mutationFn: () => {
      NavigationUtil.openLoadingScreen();

      return UserAPI.updateUser({
        ...(bodyInfoFormRef.current?.getBodyInfo() ?? {}),
        nickname: nicknameRef.current?.getInfo()?.nickname ?? '',
      });
    },
    onSettled: (data, error) => {
      NavigationUtil.closeLoadingScreen();

      if (error) {
        // TODO
        // 에러 처리
        return;
      }

      queryClient.setQueryData<User | undefined>(queries.users.me.queryKey, () => data);
    },
  });

  useEffect(() => {
    /**
     * 1. 사용자가 수정완료를 눌렀을때
     * 2. or 사용자가 back 을 했을때
     */
    const onBeforeRemove = async (
      e: EventArg<
        'beforeRemove',
        true,
        {
          action: Readonly<{
            type: string;
            payload?: object | undefined;
            source?: string | undefined;
            target?: string | undefined;
          }>;
        }
      >,
    ) => {
      if (!hasEditedInfo) {
        return;
      }

      Keyboard.dismiss();

      // Prevent default behavior of leaving the screen
      e.preventDefault();

      // 1. 사용자가 수정 완료 버튼을 눌렀을때
      if (isSavePressed.current) {
        await mutation.mutateAsync();
        // we dispatch the action we blocked earlier
        // This will continue the action that had triggered the removal of the screen
        navigation.dispatch(e.data.action);
        return;
      }

      // 만약, 유효한 값을 입력한게 아니라면 아무것도 하지 않는다.
      if (!isBodyInfoValid || !isNicknameValid) {
        return;
      }

      // 2. 사용자가 정보 수정후 back 했을때
      popup.open({
        title: tr('popup.save.change.profile.title'),
        message: tr('popup.save.change.profile.message'),
        alignButtons: 'horizontal',
        buttons: [
          {
            text: tr('popup.button.cancel'),
            isActive: false,
          },
          {
            text: tr('popup.button.save'),
            isActive: true,
            onPress: async () => {
              await mutation.mutateAsync();
              navigation.dispatch(e.data.action);
            },
          },
        ],
      });
    };

    navigation.addListener('beforeRemove', onBeforeRemove);

    return () => {
      navigation.removeListener('beforeRemove', onBeforeRemove);
    };
  }, [hasEditedInfo, mutation, navigation, popup, isBodyInfoValid, isNicknameValid]);

  const handleIsNicknameValid = useCallback((flag: boolean) => {
    setIsNicknameValid(flag);
  }, []);

  const handleIsBodyInfoValid = useCallback((flag: boolean) => {
    setIsBodyInfoValid(flag);
  }, []);

  const handleChange = useCallback(() => {
    const bodyInfo = bodyInfoFormRef.current?.getBodyInfo();
    const nickNameInfo = nicknameRef.current?.getInfo();

    if (
      user?.gender === bodyInfo?.gender &&
      user?.age === bodyInfo?.age &&
      user?.weight === bodyInfo?.weight &&
      user?.nickname === nickNameInfo?.nickname
    ) {
      setHasEditedInfo(false);
    } else {
      setHasEditedInfo(true);
    }
  }, [user]);

  const handleSavePress = () => {
    isSavePressed.current = true;
    navigation.goBack();
  };

  const handleProfileImagePress = () => {
    sheetRef.current?.open();
  };

  return (
    <>
      <KeyboardAwareScrollView
        style={styles.container}
        contentContainerStyle={[styles.contentContainer, { paddingBottom: insets.bottom + sp(32) }]}
        keyboardShouldPersistTaps="handled"
        bottomOffset={sp(20)}>
        {/* 프로필 이미지 */}
        <Touchable style={styles.profileImageButton} onPress={handleProfileImagePress}>
          <View>
            <ProfileImage style={styles.image} imageUrl={user?.thumbUrl} />
            <View style={styles.pencil}>
              <Pencil size={sp(24)} />
            </View>
          </View>
        </Touchable>

        {/* 이메일 */}
        <Text style={styles.email}>{email}</Text>

        {/* 닉네임 */}
        <Nickname ref={nicknameRef} nickname={nickname} onChange={handleChange} onValid={handleIsNicknameValid} />

        {/* 신체정보 */}
        <View style={styles.bodyInfoContainer}>
          <Text style={styles.label}>{tr('profile.body.info')}</Text>
          <View style={styles.bodyInfo}>
            <BodyInfoForm
              ref={bodyInfoFormRef}
              isLoading={false}
              age={age}
              gender={gender}
              weight={weight}
              onChange={handleChange}
              onValid={handleIsBodyInfoValid}
            />
          </View>
        </View>

        {/* 수정 완료 버튼 */}
        <Button
          disabled={!hasEditedInfo || !(isBodyInfoValid && isNicknameValid)}
          style={styles.saveButton}
          onPress={handleSavePress}>
          {tr('profile.button.edit')}
        </Button>

        {/* 탈퇴 버튼 */}
        <DeleteAccountButton />
      </KeyboardAwareScrollView>

      <OptionSheet ref={sheetRef} user={user} />
    </>
  );
};

export default ProfileScreen;
