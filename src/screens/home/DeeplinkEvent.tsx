import RouteNames from '@constants/RouteNames';
import usePopup from '@hooks/usePopup';
import NavigationUtil from '@utils/NavigationUtil';
import { isEmpty } from 'lodash';
import { useCallback, useEffect } from 'react';
import { Linking } from 'react-native';

const DeeplinkEvent = () => {
  const popup = usePopup();

  const handleDeeplinkEvent = useCallback(
    (url: string) => {
      // 팝업이 떠 있을 수 있기 때문에 닫는다.
      popup.close();

      if (!url) {
        return;
      }
      const currentRoute = NavigationUtil.getRef()?.getCurrentRoute();
      const { pathname } = new URL(url);
      const paths = pathname.split('/').filter(path => !isEmpty(path));

      if (isEmpty(paths)) {
        return;
      }

      switch (paths[0]) {
        case 'area':
          if (currentRoute?.name === RouteNames.Workout) {
            NavigationUtil.goBack();
          }
          NavigationUtil.navigate(RouteNames.AreaDetail, { areaId: parseInt(paths[1], 10) });
          break;

        case 'course':
          if (currentRoute?.name === RouteNames.Workout) {
            NavigationUtil.goBack();
          }
          NavigationUtil.navigate(RouteNames.CourseDetail, { courseId: parseInt(paths[1], 10) });
          break;

        default:
          break;
      }
    },
    [popup],
  );

  useEffect(() => {
    Linking.getInitialURL().then(url => {
      if (!url) {
        return;
      }

      handleDeeplinkEvent(url);
    });
  }, [handleDeeplinkEvent]);

  useEffect(() => {
    const subscription = Linking.addEventListener('url', ({ url }) => {
      handleDeeplinkEvent(url);
    });

    return () => {
      subscription.remove();
    };
  }, [handleDeeplinkEvent]);

  return null;
};

export default DeeplinkEvent;
