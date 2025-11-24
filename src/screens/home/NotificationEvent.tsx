import { memo, useCallback, useEffect } from 'react';
import type { PushEventName } from '@constants/index';
import RouteNames from '@constants/RouteNames';
import NavigationUtil from '@utils/NavigationUtil';
import usePopup from '@hooks/usePopup';
import { OneSignal } from 'react-native-onesignal';
import type { NotificationEventTypeMap } from 'react-native-onesignal/dist/models/NotificationEvents';

// type NotifcationEventKey = keyof typeof PushEventName;
type NotificationEventName = `${PushEventName}`;

interface NotificationData<T extends NotificationEventName> {
  eventName: T;
  eventId: string;
}

interface NotificatonCompleteVideoEvent extends NotificationData<'COMPLETE_VIDEO'> {
  workoutId: string;
  videoType: 'horizontal' | 'vertical';
}

interface NotificatonCompleteAppleSyncEvent extends NotificationData<'COMPLETE_APPLE_SYNC'> {
  workoutId: string;
}

/**
 * 가민에서 데이터 백필하는 경우
 */
interface NotificatonCompleteGarminSyncEvent extends NotificationData<'COMPLETE_GARMIN_SYNC'> {
  workoutId: string;
}

/**
 * 가민에서 데이터 백필하는 경우
 */
interface NotificatonCompleteGarminEvent extends NotificationData<'COMPLETE_GARMIN'> {
  workoutId: string;
}

/**
 * 가민에서 데이터 백필하는 경우
 */
interface NotificatonCompleteHealthConnectEvent extends NotificationData<'COMPLETE_HEALTH_CONNECT_SYNC'> {
  workoutId: string;
}

interface NotificatonRaceEvent extends NotificationData<'RACE'> {
  title: string;
  raceType: 'marathon' | 'cycling' | 'trailRunning' | 'trackingHiking';
}

type NotificationEventData =
  | NotificatonCompleteVideoEvent
  | NotificatonCompleteAppleSyncEvent
  | NotificatonCompleteGarminSyncEvent
  | NotificatonCompleteGarminEvent
  | NotificatonCompleteHealthConnectEvent
  | NotificatonRaceEvent;

const NotificationEvent = () => {
  const popup = usePopup();

  const handleNotification = useCallback(
    async (event: NotificationEventTypeMap['click']) => {
      if (!event.notification.additionalData) {
        return;
      }

      const eventData = event.notification.additionalData as NotificationEventData;

      const currentRoute = NavigationUtil.getRef()?.getCurrentRoute();

      // 팝업이 떠 있을 수 있기 때문에 닫는다.
      popup.close();

      switch (eventData.eventName) {
        case 'COMPLETE_VIDEO':
          if (currentRoute?.name === RouteNames.Workout) {
            NavigationUtil.goBack();
          }
          NavigationUtil.navigate(RouteNames.WorkoutDetail, { workoutId: parseInt(eventData.workoutId, 10) });
          break;

        case 'COMPLETE_APPLE_SYNC':
        case 'COMPLETE_HEALTH_CONNECT_SYNC':
        case 'COMPLETE_GARMIN':
          if (currentRoute?.name === RouteNames.Workout) {
            NavigationUtil.goBack();
          }
          NavigationUtil.navigate(RouteNames.WorkoutDetail, { workoutId: parseInt(eventData.workoutId, 10) });
          break;

        case 'RACE':
          if (currentRoute?.name === RouteNames.Workout) {
            NavigationUtil.goBack();
          }
          NavigationUtil.navigate(RouteNames.OutdoorRace, { title: eventData.title, raceType: eventData.raceType });
          break;

        case 'COMPLETE_GARMIN_SYNC':
          break;

        default:
          break;
      }
    },
    [popup],
  );

  useEffect(() => {
    OneSignal.Notifications.addEventListener('click', handleNotification);
    return () => {
      OneSignal.Notifications.removeEventListener('click', handleNotification);
    };
  }, [handleNotification]);

  useEffect(() => {
    const handleForegroundNotification = (event: NotificationEventTypeMap['foregroundWillDisplay']) => {
      event.preventDefault();
      // some async work

      // Use display() to display the notification after some async work
      event.getNotification().display();
    };

    OneSignal.Notifications.addEventListener('foregroundWillDisplay', handleForegroundNotification);
    return () => {
      OneSignal.Notifications.removeEventListener('foregroundWillDisplay', handleForegroundNotification);
    };
  }, []);

  return null;
};

export default memo(NotificationEvent);
