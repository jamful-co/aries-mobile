import type { ViewStyle, StyleProp } from 'react-native';
import { Text, View, StyleSheet } from 'react-native';
import dayjs from 'dayjs';
import Colors from '@constants/Colors';
import Fonts from '@constants/Fonts';
import { sp } from '@utils/index';
import WeatherIcon from './WeatherIcon';
import { type CurrentWeather } from '@apis/WeatherAPI';
import { tr } from '@utils/intl';

interface Props {
  style?: StyleProp<ViewStyle>;
  data: CurrentWeather;
  centerDesc?: string;
}

const CurrentWeatherView = ({ style, data, centerDesc }: Props) => {
  const isDay = dayjs().isAfter(data.sunrise) && dayjs().isBefore(data.sunset);

  return (
    <View style={[styles.container, style]}>
      <View style={styles.icon}>
        <WeatherIcon size={sp(36)} code={Number(data.weatherIcon)} isDay={isDay} />
      </View>
      <View style={styles.description}>
        <Text style={styles.tempText}>{data.temp.toFixed(0).replace('-0', '0')}°</Text>
        <Text style={styles.descText}>{data.weatherDescription}</Text>
        {!!centerDesc && <Text style={styles.centerDesc}>{tr('label.position.base', { position: centerDesc })}</Text>}
      </View>
    </View>
  );
};

export default CurrentWeatherView;

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.WHITE,
    paddingHorizontal: sp(12),
    paddingVertical: sp(16),
    borderWidth: 1,
    borderColor: 'rgba(0, 0, 0, 0.05)',
    borderRadius: sp(16),
    marginTop: sp(24),
  },

  icon: {
    width: sp(36),
    height: sp(36),
    marginRight: sp(11),
  },

  description: {
    display: 'flex',
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
  },

  tempText: {
    marginRight: sp(6),
    color: Colors.PRIMARY_DARK_BLUE,
    ...Fonts.b1B,
  },

  descText: {
    color: Colors.PRIMARY_DARK_BLUE,
    ...Fonts.b1B,
  },

  centerDesc: {
    alignSelf: 'flex-start',
    width: '100%',
    marginTop: sp(3),
    color: Colors.PRIMARY_DARK_BLUE,
    ...Fonts.b2M,
  },
});
