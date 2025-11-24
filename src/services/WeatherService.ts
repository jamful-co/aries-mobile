import type { NativeModule } from 'react-native';
import { NativeModules, Platform } from 'react-native';

const { WeatherModule } = NativeModules;

/**
 * 날씨 정보
 *
 * @interface {Object} Weather
 * @prop {number} apparentTemperature - 체감온도
 * @prop {number} temperature - 온도
 * @prop {number} humidity - 습도
 */
interface Weather {
  apparentTemperature: number;
  temperature: number;
  humidity: number;
}

interface WeatherModule extends NativeModule {
  getCurrentWeather: (coord: Coordinate) => Promise<Weather>;
}

declare module 'react-native' {
  interface NativeModulesStatic {
    WeatherModule: WeatherModule;
  }
}

/**
 * NOTE: iPhone 16 이상에서만 사용해야 합니다.
 */
class WeatherService {
  isAvailable = () => {
    return Platform.OS === 'ios' && parseInt(Platform.Version, 10) >= 16;
  };

  getCurrentWeather = (coord: Coordinate) => {
    if (!this.isAvailable()) {
      throw new Error('Weather service is only available since iOS 16');
    }

    return WeatherModule.getCurrentWeather(coord);
  };
}

export default new WeatherService();
