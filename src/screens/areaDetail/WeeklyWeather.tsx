import { Text, View, StyleSheet, ScrollView, Linking } from 'react-native';
import dayjs from 'dayjs';
import Colors from '@constants/Colors';
import Fonts from '@constants/Fonts';
import { sp } from '@utils/index';
import WeatherIcon from './WeatherIcon';
import type { CurrentWeather, WeeklyWeather, WeatherContent, SurfaceConditionInfo } from '@apis/WeatherAPI';
import WindArrow from '@assets/svgs/icon_wind.svg';
import { tr } from '@utils/intl';

interface Props {
  data: WeeklyWeather;
  currentWeather: CurrentWeather;
  surfaceConditionInfo?: SurfaceConditionInfo;
}

const windDirectionStr = [
  tr('label.compass.n'),
  tr('label.compass.ne'),
  tr('label.compass.e'),
  tr('label.compass.es'),
  tr('label.compass.s'),
  tr('label.compass.sw'),
  tr('label.compass.w'),
  tr('label.compass.nw'),
  tr('label.compass.n'),
];

const WeeklyWeatherView = ({ data, currentWeather, surfaceConditionInfo }: Props) => {
  const weathers = data.content.slice(0, 10);

  const handleCopyPress = () => {
    Linking.openURL('https://openweathermap.org/');
  };

  const renderWeeklyItem = (weatherInfo: WeatherContent, i: number) => {
    const itemDate = dayjs.unix(weatherInfo.dt);

    return (
      <View style={[styles.weeklyItem, i === 0 && styles.weeklyFirstItem]} key={`weekly-${i}`}>
        {itemDate.isToday() ? (
          <Text style={styles.dayItemToday}>{tr('label.today')}</Text>
        ) : (
          <Text style={styles.dayItemDayText}>{itemDate.format('ddd')}</Text>
        )}

        <View style={styles.dayItemIcon}>
          <WeatherIcon code={Number(weatherInfo.weather.weatherIcon)} size={sp(32)} isDay={true} />
        </View>
        <Text style={styles.dayItemTemp}>{weatherInfo.temp.min.toFixed(0).replace('-0', '0')}°</Text>
        <Text style={styles.dayItemTemp}>{weatherInfo.temp.max.toFixed(0).replace('-0', '0')}°</Text>
        <Text style={styles.dayItemPop}>{(weatherInfo.pop * 100).toFixed(0)}%</Text>
        <View style={styles.dayItemDeg}>
          <WindArrow style={{ transform: [{ rotate: `${weatherInfo.deg}deg` }] }} />
        </View>
        <Text style={styles.dayItemSpeed}>{weatherInfo.speed.toFixed(0)}</Text>
      </View>
    );
  };

  return (
    <View style={styles.container}>
      <View style={styles.todayContainer}>
        <View>
          <View style={styles.todayRow1}>
            <Text style={styles.dayText}>{dayjs().format('dddd')}</Text>
          </View>
          <Text style={styles.bigTempText}>{currentWeather.temp.toFixed(0).replace('-0', '0')}°</Text>
          <View style={styles.todayInfoRow}>
            <Text style={styles.todayInfoText}>
              {`${tr('label.wind.direction', { direction: windDirectionStr[Math.floor((currentWeather.deg + 22.5) / 45)] })} ${currentWeather.speed.toFixed(0)}m/s`}
            </Text>
          </View>
          <View style={styles.todayInfoRow}>
            <Text style={styles.todayInfoText}>
              {tr('label.sunrise')} {dayjs(currentWeather.sunrise).format('H:mm')}
            </Text>
            <Text style={styles.todayInfoText}>
              {tr('label.sunset')} {dayjs(currentWeather.sunset).format('HH:mm')}
            </Text>
          </View>
        </View>

        <WeatherIcon code={Number(currentWeather.weatherIcon)} size={sp(118)} isDay={true} />
      </View>
      <ScrollView style={styles.weeklyContainer} horizontal={true} showsHorizontalScrollIndicator={false}>
        <View style={styles.weeklyLeft}>
          <Text style={styles.weeklyLeft1}>{tr('label.weather')}</Text>
          <Text style={styles.weeklyLeft2}>{tr('label.rainfall')}%</Text>
          <Text style={styles.weeklyLeft3}>{tr('label.wind')}</Text>
          <Text style={styles.weeklyLeft3}>m/s</Text>
        </View>
        {weathers.map(renderWeeklyItem)}
      </ScrollView>

      {!!surfaceConditionInfo && surfaceConditionInfo.condition && (
        <View style={styles.surfaceInfo}>
          <Text style={styles.surfaceLabel}>{tr('label.ground.prediction')}*</Text>
          <Text style={styles.surfaceTitle}>{surfaceConditionInfo.condition.title}</Text>
          <Text style={styles.surfaceDesc}>{surfaceConditionInfo.condition.description}</Text>
        </View>
      )}

      <View style={styles.infoContainer}>
        <Text style={styles.openweatherCopy} onPress={handleCopyPress}>
          OpenWeather
        </Text>
        <Text style={styles.updatedAt}>
          {dayjs(data.updatedAt).format('M.D. HH:mm')} {tr('label.update')}
        </Text>
      </View>
    </View>
  );
};

export default WeeklyWeatherView;

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },

  todayContainer: {
    marginHorizontal: sp(28),
    paddingBottom: sp(15),
    marginBottom: sp(15),
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    borderBottomWidth: sp(2),
    borderBottomColor: Colors.COOL_GREY_100,
  },

  todayRow1: {
    display: 'flex',
    flexDirection: 'row',
    alignItems: 'center',
  },

  dayText: {
    ...Fonts.b1B,
    color: Colors.PRIMARY_DARK_BLUE,
    marginRight: sp(12),
  },

  tempText: {
    ...Fonts.b2M,
    color: Colors.PRIMARY_DARK_BLUE,
  },

  bigTempText: {
    ...Fonts.h1,
    color: Colors.PRIMARY_DARK_BLUE,
  },

  todayInfoRow: {
    flexDirection: 'row',
    marginTop: sp(6),
  },

  todayInfoText: {
    ...Fonts.b2M,
    color: Colors.PRIMARY_DARK_BLUE,
    minWidth: sp(64),
  },

  weeklyContainer: {
    flexDirection: 'row',
  },

  weeklyLeft: {
    width: sp(37),
    marginLeft: sp(28),
  },

  weeklyLeft1: {
    ...Fonts.b3B,
    color: Colors.COOL_GREY_100,
    marginBottom: sp(106),
  },

  weeklyLeft2: {
    ...Fonts.b3B,
    color: Colors.COOL_GREY_100,
    marginBottom: sp(26),
  },
  weeklyLeft3: {
    ...Fonts.b3B,
    color: Colors.COOL_GREY_100,
  },

  weeklyItem: {
    borderLeftWidth: sp(1),
    borderLeftColor: Colors.COOL_GREY_10,
    alignItems: 'center',
    width: sp(49),
  },

  weeklyFirstItem: {
    borderLeftColor: Colors.COOL_GREY_20,
  },

  dayItemDayText: {
    ...Fonts.b3M,
    color: Colors.COOL_GREY_80,
  },

  dayItemToday: {
    ...Fonts.b3M,
    color: Colors.PRIMARY_BLUE,
  },

  dayItemIcon: {
    marginTop: sp(10),
  },

  dayItemTemp: {
    marginTop: sp(10),
    color: Colors.COOL_GREY_100,
    ...Fonts.b3B,
  },

  dayItemPop: {
    marginTop: sp(10),
    ...Fonts.b3M,
    color: Colors.PRIMARY_BLUE,
  },

  dayItemDeg: {
    marginTop: sp(10),
    justifyContent: 'center',
    height: sp(28),
  },

  dayItemSpeed: {
    marginTop: sp(5),
    color: Colors.PRIMARY_BLUE,
    ...Fonts.b3B,
  },

  infoContainer: {
    marginTop: sp(15),
    flexDirection: 'row',
    marginRight: sp(24),
    justifyContent: 'flex-end',
  },

  openweatherCopy: {
    textDecorationLine: 'underline',
    ...Fonts.b3R,
    color: Colors.COOL_GREY_80,
  },

  updatedAt: {
    ...Fonts.b3R,
    color: Colors.COOL_GREY_80,
  },

  surfaceInfo: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    backgroundColor: Colors.COOL_GREY_10,
    borderRadius: sp(16),
    marginHorizontal: sp(24),
    marginTop: sp(15),
    paddingVertical: sp(16),
    paddingHorizontal: sp(18),
  },

  surfaceLabel: {
    ...Fonts.b3B,
    color: Colors.PRIMARY_DARK_BLUE,
    marginRight: sp(10),
  },

  surfaceTitle: {
    ...Fonts.b1B,
    color: Colors.PRIMARY_BLUE,
    flexGrow: 1,
  },

  surfaceDesc: {
    ...Fonts.b2M,
    color: Colors.COOL_GREY_80,
    flexGrow: 1,
    marginTop: sp(5),
  },
});
