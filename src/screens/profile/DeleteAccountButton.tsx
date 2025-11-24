import Touchable from '@components/Touchable';
import Colors from '@constants/Colors';
import Fonts from '@constants/Fonts';
import useAuth from '@hooks/useAuth';
import usePopup from '@hooks/usePopup';
import { sp } from '@utils/index';
import { tr } from '@utils/intl';
import React from 'react';
import { StyleSheet, Text } from 'react-native';

const DeleteAccountButton = (): JSX.Element => {
  const popup = usePopup();
  const { deleteAccount } = useAuth();

  const handlePress = () => {
    popup.open({
      title: tr('popup.delete.account.title'),
      message: tr('popup.delete.account.message'),
      alignButtons: 'vertical',
      buttons: [
        {
          text: tr('popup.button.delete.account'),
          isActive: true,
          onPress: () => {
            deleteAccount();
          },
        },
        {
          text: tr('popup.button.cancel'),
        },
      ],
    });
  };

  return (
    <Touchable onPress={handlePress}>
      <Text style={styles.text}>{tr('popup.button.delete.account')}</Text>
    </Touchable>
  );
};

const styles = StyleSheet.create({
  text: {
    ...Fonts.b2M,
    color: Colors.COOL_GREY_80,
    marginBottom: sp(16),
  },
});

export default DeleteAccountButton;
