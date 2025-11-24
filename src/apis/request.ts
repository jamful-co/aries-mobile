import Bugsnag from '@bugsnag/react-native';
import StorageService, { StorageKey } from '@services/StorageService';
import axios, { isAxiosError } from 'axios';
import { Platform } from 'react-native';
import Config from 'react-native-config';
import DeviceInfo from 'react-native-device-info';

const appVersion = DeviceInfo.getVersion();
const systemVersion = DeviceInfo.getSystemVersion();
const systemName = DeviceInfo.getSystemName();
const model = DeviceInfo.getModel();
const manufacturer = DeviceInfo.getManufacturerSync();

const refreshAuthToken = async (refreshToken: string) => {
  try {
    const { data } = await instance.post<AuthToken>('/auth/v1/token', {
      grantType: 'refreshToken',
      refreshToken,
    });

    // 갱신된 토큰 저장
    StorageService.setValue<AuthToken>(StorageKey.AuthToken, data);

    return data;
  } catch (error) {
    StorageService.remove(StorageKey.AuthToken);

    if (isAxiosError(error)) {
      const axiosError = error;

      Bugsnag.notify({ name: 'Refresh Token Error', message: axiosError.message }, event => {
        event.addMetadata('Error Info', axiosError.toJSON());
      });
    }
  }
};

const instance = axios.create({
  baseURL: Config.API_HOST,
  headers: {
    accept: 'application/json',
    'content-type': 'application/json',
    'x-aries-platform': Platform.OS,
    'x-aries-app-version': appVersion,
    'x-aries-os': `${systemName}/${systemVersion}`,
    'x-aries-manufacturer': `${manufacturer}/${model}`,
  },
});

instance.interceptors.request.use(config => {
  const authToken = StorageService.getValue<AuthToken>(StorageKey.AuthToken);
  if (authToken) {
    config.headers.Authorization = `Bearer ${authToken.accessToken}`;
  }

  return config;
});

instance.interceptors.response.use(
  response => response,
  async error => {
    const { config, response } = error;

    // 토큰 만료된 경우에 대한 처리
    if (response?.status === 401 && response?.data?.message === 'TOKEN_EXPIRED') {
      const originalRequest = config;
      const authToken = StorageService.getValue<AuthToken>(StorageKey.AuthToken);

      if (authToken) {
        const newAuthToken = await refreshAuthToken(authToken.refreshToken);

        if (newAuthToken) {
          // 실패한 요청을 갱신된 토큰으로 재요청
          originalRequest.headers.Authorization = `Bearer ${newAuthToken.accessToken}`;
          return instance(originalRequest);
        }
      }
    }

    return Promise.reject(error);
  },
);

export default instance;
