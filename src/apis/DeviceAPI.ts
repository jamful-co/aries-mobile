import request from '@apis/request';
import type { UserDeviceType } from '@constants/index';
import { template } from '@utils/index';
import type { AxiosResponse } from 'axios';

// API Path
const Path = {
  CONNECT_GARMIN: '/user-device/v1/me/devices/garmin',
  DISCONNECT_DEVICE: template`/user-device/v1/me/devices/${'userDeviceId'}`,
  CONNECTED_DEVICES: '/user-device/v1/me/devices',
};

export interface UserDevice {
  id: number;
  userId: number;
  type: UserDeviceType;
  deviceId: string;
  createAt: string;
}

/**
 * 가민 디바이스를 연결한다.
 *
 * @see https://www.notion.so/Upsert-Notification-Token-f9fdba0d4f8c493ead0ed840484b6149
 */
const connectGarminDevice = (accessToken: string) => {
  return request
    .post<UserDevice, AxiosResponse<UserDevice>>(Path.CONNECT_GARMIN, { accessToken })
    .then(response => response.data);
};

/**
 * 디바이스 연결을 해제한다.
 */
const disconnectDevice = (userDeviceId: number) => {
  return request
    .delete<{}, AxiosResponse<{}>>(Path.DISCONNECT_DEVICE({ userDeviceId }))
    .then(response => response.data);
};

/**
 * 연결된 디바이스 목록을 조회한다.
 */
const getConnectedDevices = () => {
  return request.get<UserDevice[], AxiosResponse<UserDevice[]>>(Path.CONNECTED_DEVICES).then(response => response.data);
};

export default {
  connectGarminDevice,
  getConnectedDevices,
  disconnectDevice,
};
