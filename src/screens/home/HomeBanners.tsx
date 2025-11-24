import React from 'react';
import { StyleSheet, ScrollView, View, Text, ImageBackground } from 'react-native';
import { useQuery } from '@tanstack/react-query';
import type { AxiosError } from 'axios';

import Colors from '@constants/Colors';
import Fonts from '@constants/Fonts';
import { sp } from '@utils/index';
import BannerAPI, { type Banner } from '@apis/BannerAPI';
import Touchable from '../../components/Touchable';
import { showWebView } from '@routes/Home';
import { useNavigation } from '@react-navigation/native';
import type { MainTabScreenProps } from '@navigators/types';
import RouteNames from '@constants/RouteNames';
import { track } from '@amplitude/analytics-react-native';
import LoggingEvents from '@constants/LoggingEvents';
import { tr } from '@utils/intl';

interface Props {
  isCompact: boolean;
  isReady: boolean;
}

const HomeBanners = ({ isReady, isCompact }: Props) => {
  const navigation = useNavigation<MainTabScreenProps<RouteNames.Home>['navigation']>();
  const { data } = useQuery<Banner[], AxiosError<Banner[]>>({
    queryKey: ['home-banners'],
    queryFn: BannerAPI.getHomeBanners,
  });

  const handleBannerPress = (item: Banner) => {
    track(LoggingEvents.PressedHomeBanner, {
      'banner id': item.id,
      'banner title': item.title,
    });

    if (item.linkType === 'web') {
      showWebView({ url: item.linkUrl, title: item.pageTitle });
      return;
    }

    if (item.linkType === 'app') {
      const url = new URL(item.linkUrl);

      if (url.hostname === 'outdoor-race') {
        navigation.navigate(RouteNames.OutdoorRace, { title: item.pageTitle });
      }
    }
  };

  const renderItem = (item: Banner, index: number) => {
    return (
      <Touchable key={`banner-item-${item.id}-${index}`} onPress={() => handleBannerPress(item)}>
        <ImageBackground
          style={[styles.bannerContainer, isCompact && styles.bannerContainerSmall, index === 0 && { marginLeft: 0 }]}
          imageStyle={styles.bannerImage}
          source={{ uri: item.imagePath }}
          resizeMode="cover">
          <Text style={styles.bannerSubTitle}>{item.subTitle}</Text>
          <Text style={[styles.bannerTitle, isCompact && styles.bannerTitleSmall]}>{item.title}</Text>
        </ImageBackground>
      </Touchable>
    );
  };

  if (!isReady || !data) {
    return null;
  }

  return (
    <View style={styles.outerContainer}>
      {!isCompact && <Text style={styles.title}>{tr('home.banner.title')}</Text>}
      <ScrollView
        contentContainerStyle={styles.scrollContainer}
        horizontal={true}
        showsHorizontalScrollIndicator={false}>
        {data.map((item, index) => renderItem(item, index))}
      </ScrollView>
    </View>
  );
};

export default HomeBanners;

const styles = StyleSheet.create({
  outerContainer: {
    paddingBottom: sp(20),
  },

  title: {
    ...Fonts.h7,
    color: Colors.PRIMARY_DARK_BLUE,
    marginHorizontal: sp(20),
    marginBottom: sp(20),
  },

  scrollContainer: {
    paddingHorizontal: sp(20),
  },

  bannerContainer: {
    width: sp(200),
    height: sp(260),
    marginLeft: sp(7),
    paddingTop: sp(30),
    paddingHorizontal: sp(16),
    flex: 1,
    flexDirection: 'column',
    justifyContent: 'flex-start',
  },

  bannerContainerSmall: {
    height: sp(124),
    paddingTop: 0,
    paddingBottom: sp(20),
    justifyContent: 'flex-end',
  },

  bannerImage: {
    width: sp(200),
    borderRadius: sp(16),
    paddingTop: sp(30),
  },

  bannerImageSmall: {
    height: sp(124),
  },

  bannerSubTitle: {
    ...Fonts.b3B,
    color: Colors.WHITE,
  },

  bannerTitle: {
    ...Fonts.h6,
    color: Colors.WHITE,
  },

  bannerTitleSmall: {
    ...Fonts.h7,
  },
});
