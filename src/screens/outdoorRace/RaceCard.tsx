import type { RaceSchedule } from '@apis/RaceAPI';
import Touchable from '@components/Touchable';
import Colors from '@constants/Colors';
import Fonts from '@constants/Fonts';
import { InvalidImageURL } from '@constants/index';
import Bike from '@svgs/Bike';
import Hike from '@svgs/Hike';
import Run from '@svgs/Run';
import TrailRun from '@svgs/TrailRun';
import { sp } from '@utils/index';
import { tr } from '@utils/intl';
import dayjs from 'dayjs';
import { isEmpty } from 'lodash';
import { useState } from 'react';
import { ImageBackground, Linking, StyleSheet, Text, View } from 'react-native';

interface Props {
  schedule: RaceSchedule;
  raceType: OutdoorRaceType;
}

type ImageLoadStatus = 'idle' | 'loading' | 'loaded' | 'error';

const getDateRangeText = (start: string, end?: string, firstCome?: boolean) => {
  const sDate = dayjs(start);
  let result = sDate.format('LL(dd)');

  if (firstCome) {
    return result + ` - ${tr('outdoor.fcfs')}`;
  }

  if (!end) {
    return result;
  }

  const eDate = dayjs(end);
  if (eDate.diff(sDate, 'day') < 1 && sDate.get('day') === eDate.get('day')) {
    return result;
  }

  result += eDate.format(' - LL(dd)');
  return result;
};

const RaceCard = ({ schedule, raceType }: Props) => {
  const {
    title,
    startDate,
    endDate,
    registerStartDate,
    registerEndDate,
    siteUrl,
    place,
    fee,
    posterImageUrl,
    course,
    isRegistering,
    firstCome,
  } = schedule;

  const [imageLoadStatus, setImageLoadStatus] = useState<ImageLoadStatus>('idle');

  const handleLinkPress = () => {
    if (!siteUrl) {
      return;
    }

    Linking.openURL(siteUrl);
  };

  const renderActivityIcon = () => {
    // see: https://github.com/facebook/react-native/pull/9416#issuecomment-255906525
    if (!isEmpty(posterImageUrl) && imageLoadStatus !== 'error') {
      return null;
    }

    switch (raceType) {
      case 'marathon':
        return <Run size={sp(24)} color={Colors.COOL_GREY_50} />;

      case 'cycling':
        return <Bike size={sp(24)} color={Colors.COOL_GREY_50} />;

      case 'trailRunning':
        return <TrailRun size={sp(24)} color={Colors.COOL_GREY_50} />;

      case 'trackingHiking':
        return <Hike size={sp(24)} color={Colors.COOL_GREY_50} />;

      default:
        return null;
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.top}>
        <View>
          <ImageBackground
            style={styles.poster}
            source={{ uri: posterImageUrl || InvalidImageURL }}
            onLoadStart={() => setImageLoadStatus('loading')}
            onLoad={() => setImageLoadStatus('loaded')}
            onError={() => setImageLoadStatus('error')}>
            {renderActivityIcon()}
            <View style={[StyleSheet.absoluteFill, styles.posterOutline]} />
          </ImageBackground>
          {isRegistering && (
            <View style={styles.badge}>
              <Text style={styles.badgeText}>{tr('outdoor.race.registring')}</Text>
            </View>
          )}
        </View>

        <View style={styles.raceSummary}>
          <Text style={styles.raceTitle}>{title}</Text>

          <View style={[styles.topDateRangeInfo, { marginBottom: sp(5) }]}>
            <Text style={[styles.topDateRangeText, { marginRight: sp(8) }]}>{tr('outdoor.race')}</Text>
            <Text style={[styles.topDateRangeText, { flex: 1, color: Colors.PRIMARY_BLUE }]}>
              {getDateRangeText(startDate, endDate)}
            </Text>
          </View>

          <View style={styles.topDateRangeInfo}>
            <Text style={[styles.topDateRangeText, { marginRight: sp(8) }]}>{tr('outdoor.registration')}</Text>
            <Text style={[styles.topDateRangeText, { flex: 1 }]}>
              {getDateRangeText(registerStartDate, registerEndDate, firstCome)}
            </Text>
          </View>
        </View>
      </View>

      <View style={styles.bottom}>
        <View style={styles.bottomItemInfo}>
          <Text style={styles.bottomItemInfoKey}>{tr('label.place')}</Text>
          <Text style={styles.bottomItemInfoValue}>{place}</Text>
        </View>
        <View style={styles.bottomItemInfo}>
          <Text style={styles.bottomItemInfoKey}>{tr('label.fee')}</Text>
          <Text style={styles.bottomItemInfoValue}>{fee}</Text>
        </View>
        <View style={[styles.bottomItemInfo, !siteUrl && { marginBottom: 0 }]}>
          <Text style={styles.bottomItemInfoKey}>{tr('label.course')}</Text>
          <Text style={styles.bottomItemInfoValue}>{course}</Text>
        </View>

        {!!siteUrl && (
          <Touchable style={styles.linkButton} onPress={handleLinkPress}>
            <Text style={styles.linkButtonLabel}>{tr('label.race.site')}</Text>
          </Touchable>
        )}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    width: '100%',
  },

  top: {
    flexDirection: 'row',
    marginBottom: sp(15),
  },

  raceSummary: {
    flex: 1,
    paddingTop: sp(2),
    marginLeft: sp(15),
    justifyContent: 'flex-start',
  },

  poster: {
    width: sp(64),
    height: sp(93),
    borderRadius: sp(9),
    overflow: 'hidden',
    backgroundColor: Colors.COOL_GREY_10,
    alignItems: 'center',
    justifyContent: 'center',
  },

  posterOutline: {
    borderRadius: sp(9),
    borderWidth: sp(1),
    borderColor: 'rgba(0, 0, 0, 0.08)',
  },

  badge: {
    position: 'absolute',
    top: 0,
    left: 0,
    width: sp(40),
    height: sp(20),
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.PRIMARY_GREEN,
  },

  badgeText: {
    ...Fonts.b4B,
    color: Colors.WHITE,
  },

  raceTitle: {
    ...Fonts.h7,
    color: Colors.PRIMARY_DARK_BLUE,
    marginBottom: sp(3),
  },

  topDateRangeInfo: {
    flexDirection: 'row',
  },

  topDateRangeText: {
    ...Fonts.b2M,
    color: Colors.COOL_GREY_100,
  },

  bottom: {
    marginTop: sp(4),
    padding: sp(20),
    borderRadius: sp(12),
    backgroundColor: Colors.COOL_GREY_10,
  },

  bottomItemInfo: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: sp(20),
  },

  bottomItemInfoKey: {
    marginRight: sp(10),
    ...Fonts.b2B,
    width: sp(60),
    textAlign: 'left',
    color: Colors.COOL_GREY_80,
  },

  bottomItemInfoValue: {
    flex: 1,
    ...Fonts.b2B,
    color: Colors.COOL_GREY_100,
    textAlign: 'right',
  },

  linkButton: {
    height: sp(50),
    backgroundColor: Colors.COOL_GREY_20,
    borderRadius: sp(16),
    alignItems: 'center',
    justifyContent: 'center',
  },

  linkButtonLabel: {
    ...Fonts.b2B,
    color: Colors.PRIMARY_BLUE,
  },
});

export default RaceCard;
