import ProfileImage from '@components/ProfileImage';
import Colors from '@constants/Colors';
import Fonts from '@constants/Fonts';
import useMeQuery from '@hooks/useMeQuery';
import ChevronRight from '@svgs/ChevronRight';
import { sp } from '@utils/index';
import React from 'react';
import { StyleSheet, Text, View } from 'react-native';

const ProfileItem = (): JSX.Element => {
  const user = useMeQuery();

  return (
    <View style={styles.container}>
      <ProfileImage style={styles.image} imageUrl={user?.thumbUrl} />
      <Text style={styles.nickname}>{user?.nickname}</Text>
      <View style={styles.right}>
        <ChevronRight size={20} color={Colors.COOL_GREY_50} />
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    height: sp(56),
    alignItems: 'center',
  },

  image: {
    width: sp(56),
    height: sp(56),
  },

  nickname: {
    width: sp(230),
    marginLeft: sp(14),
    ...Fonts.h7,
    color: Colors.GREY_900,
  },

  right: {
    flex: 1,
    alignItems: 'flex-end',
  },
});

export default ProfileItem;
