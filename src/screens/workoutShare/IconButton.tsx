import Touchable from '@components/Touchable';
import Colors from '@constants/Colors';
import Fonts from '@constants/Fonts';
import Download from '@svgs/Download';
import Facebook from '@svgs/Facebook';
import Instagram from '@svgs/Inatagram';
import KakaoLogo from '@svgs/KakaoLogo';
import Link from '@svgs/Link';
import More from '@svgs/More';
import TikTok from '@svgs/TikTok';
import { sp } from '@utils/index';
import React from 'react';
import { StyleSheet, Text, View } from 'react-native';

interface Props {
  iconName: 'kakaotalk' | 'instagram' | 'tiktok' | 'facebook' | 'download' | 'more' | 'link';
  label: string;
  onPress?: () => void;
}

const IconButton = ({ iconName, label, onPress }: Props): JSX.Element => {
  const renderIcon = () => {
    switch (iconName) {
      case 'kakaotalk':
        return <KakaoLogo color={Colors.PRIMARY_BLUE} />;

      case 'instagram':
        return <Instagram />;

      case 'download':
        return <Download />;

      case 'tiktok':
        return <TikTok />;

      case 'facebook':
        return <Facebook />;

      case 'more':
        return <More />;

      case 'link':
        return <Link />;

      default:
        return null;
    }
  };

  return (
    <Touchable style={styles.container} onPress={onPress}>
      <View style={styles.iconBackground}>{renderIcon()}</View>

      <Text style={styles.label}>{label}</Text>
    </Touchable>
  );
};

const styles = StyleSheet.create({
  container: {
    marginHorizontal: sp(11),
  },

  iconBackground: {
    width: sp(60),
    height: sp(60),
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.COOL_GREY_20,
    borderRadius: sp(32),
  },

  label: {
    maxWidth: sp(72),
    marginTop: sp(6),
    textAlign: 'center',
    ...Fonts.b3M,
    color: Colors.COOL_GREY_80,
  },
});

export default IconButton;
