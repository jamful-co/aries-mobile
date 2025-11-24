import { Identify, identify, init, setUserId, track } from '@amplitude/analytics-react-native';
import LoggingEvents from '@constants/LoggingEvents';
import { queries } from '@queries/index';
import HealthService from '@services/HealthService';
import WorkoutService from '@services/WorkoutService';
import queryClient from '@utils/queryClient';
import Config from 'react-native-config';

const HeadlessTask = async () => {
  try {
    // 일단, 사용자 정보가 존재한다면 앱이 실행중이 상태이기 때문에 무시한다.
    // 민약 앱이 백그라운드에서 살아 있는 상태에서도 로직을 수행해야 한다면 추가 작업이 필요할 수 있다.
    if (queryClient.getQueryData(queries.users.me.queryKey)) {
      return;
    }

    // 앱이 실행중이 아니었기 때문에 사용자 정보를 가져온 이후에
    // 로깅과 헬스 데이터 동기화를 위해서는 먼저 초기화 작업이 필요하다.

    const user = await queryClient.fetchQuery(queries.users.me);
    if (!user) {
      return;
    }

    init(Config.AMPLITUDE_API_KEY, undefined, {
      minIdLength: 1,
    })
      .promise.then(() => {
        setUserId(`${user.id}`);
        const identifyObj = new Identify();
        if (user.email) {
          identifyObj.set('email', user.email);
        }
        identifyObj.set('nickname', user.nickname);
        return identify(identifyObj).promise;
      })
      .then(() => {
        track(LoggingEvents.AwakenedBySilentPush);
      });

    const initialized = await HealthService.initialize();
    if (!initialized) {
      return;
    }

    const hasAllPermissions = await HealthService.hasAllPermissions();
    if (!hasAllPermissions) {
      return;
    }

    await WorkoutService.syncWorkouts(user.lastHealthConnectSyncedAt);
  } catch (error) {}
};

export default HeadlessTask;
