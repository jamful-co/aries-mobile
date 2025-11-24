import request from '@apis/request';
import type { AxiosResponse } from 'axios';

// API Path
const Path = {
  TOKEN: '/notification/v2/me/tokens',
  SETTING: '/user-setting/v2/me/settings/notification',
};

/**
 * FCM 토큰을 서버에 등록한다.
 *
 * @see https://www.notion.so/Upsert-Notification-Token-f9fdba0d4f8c493ead0ed840484b6149
 */
const registerToken = (token: string) => {
  return request
    .post<{}, AxiosResponse<{}>>(Path.TOKEN, {
      token,
    })
    .then(response => response.data);
};

export interface PushSetting {
  allowSystemPush: boolean;
  allowMarathonPush: boolean;
  allowCyclingPush: boolean;
  allowTrailRunningPush: boolean;
  allowTrackingHikingPush: boolean;
}

/**
 * 알림 설정을 조회한다.
 *
 * @see https://www.notion.so/Get-User-Notification-Setting-8ac7663811a1481da79158ae5f6c0915
 */
const getNotificationSettings = () => {
  return request.get<undefined, AxiosResponse<PushSetting>>(Path.SETTING).then(response => response.data);
};

/**
 * 알림 설정을 업데이트한다.
 *
 * @see https://www.notion.so/Upsert-Notification-Setting-0d0baff4a8414045b87099c1e5c6467c
 */
const updateNotificationSettings = (setting: Partial<PushSetting>) => {
  return request
    .post<Partial<PushSetting>, AxiosResponse<PushSetting>>(Path.SETTING, setting)
    .then(response => response.data);
};

export default {
  registerToken,
  getNotificationSettings,
  updateNotificationSettings,
};
