import request from '@apis/request';
import { template } from '@utils/index';
import type { AxiosResponse } from 'axios';

const Path = {
  CURRENT_WEATHER: template`/weather/v1/${'type'}s/${'targetId'}/current`,
  WEEKLY_WEATHER: template`/weather/v1/${'type'}s/${'targetId'}/forecast`,
  SURFACE_CONDITION: template`/weather/v1/courses/${'targetId'}/surface`,
};

export interface CurrentWeather {
  id: number;
  targetType: 'area' | 'course';
  targetId: number;
  weatherDescription: string;
  weatherIcon: string;
  temp: number;
  humidity: number;
  rainAmount: number;
  snowAmount: number;
  sunset: Date;
  sunrise: Date;
  deg: number;
  speed: number;
  createdAt: Date;
  updatedAt: Date;
}

export interface WeeklyWeather {
  id: number;
  targetType: 'area' | 'course';
  targetId: number;
  content: WeatherContent[];
  createdAt: Date;
  updatedAt: Date;
}

export interface WeatherContent {
  dt: number;
  sunrise: number;
  sunset: number;
  temp: {
    day: number;
    min: number;
    max: number;
    night: number;
    eve: number;
    morn: number;
  };
  feelsLike: {
    day: number;
    night: number;
    eve: number;
    morn: number;
  };
  pressure: number;
  humidity: number;
  weather: {
    id: number;
    main: string;
    description: string;
    icon: string;
    weatherIcon: string;
  };
  speed: number;
  deg: number;
  gust: number;
  clouds: number;
  pop: number;
  rain: number;
  snow: number;
}

export interface SurfaceConditionInfo {
  courseId: number;
  condition?: { title: string; description: string };
}

const getCurrentWeather = (type: 'area' | 'course', targetId: number) => {
  return request
    .get<CurrentWeather, AxiosResponse<CurrentWeather>>(Path.CURRENT_WEATHER({ type, targetId }))
    .then(response => response.data);
};

const getWeeklyWeather = (type: 'area' | 'course', targetId: number) => {
  return request
    .get<WeeklyWeather, AxiosResponse<WeeklyWeather>>(Path.WEEKLY_WEATHER({ type, targetId }))
    .then(response => response.data);
};

const getSurfaceCondition = (targetId: number) => {
  return request
    .get<WeeklyWeather, AxiosResponse<SurfaceConditionInfo | null>>(Path.SURFACE_CONDITION({ targetId: targetId }))
    .then(response => response.data);
};

export default {
  getCurrentWeather,
  getWeeklyWeather,
  getSurfaceCondition,
};
