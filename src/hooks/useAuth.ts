import type { AuthParams } from '@apis/AuthAPI';
import AuthAPI from '@apis/AuthAPI';
import UserAPI from '@apis/UserAPI';
import Bugsnag from '@bugsnag/react-native';
import { appFlowState } from '@recoils/appFlow.recoil';
import StorageService, { StorageKey } from '@services/StorageService';
import { useQueryClient } from '@tanstack/react-query';
import type { AxiosError } from 'axios';
import dayjs from 'dayjs';
import { useCallback, useEffect, useState } from 'react';
import { useResetRecoilState, useSetRecoilState } from 'recoil';
import { setUserId, reset, identify, Identify, track } from '@amplitude/analytics-react-native';
import LoggingEvents from '@constants/LoggingEvents';
import { workoutConfigState } from '@recoils/workoutConfig.recoil';
import { searchHistoryState } from '@screens/search/recoils/searchHistory.recoil';
import WorkoutService from '@services/WorkoutService';
import type { QueryKeys } from '@queries/index';
import { queries } from '@queries/index';
import { OneSignal } from 'react-native-onesignal';

const useAuth = () => {
  const queryClient = useQueryClient();
  const setAppFlow = useSetRecoilState(appFlowState);
  const resetWorkoutConfig = useResetRecoilState(workoutConfigState);
  const resetSearchHistory = useResetRecoilState(searchHistoryState);

  const [authToken, setAuthToken] = useState<AuthToken | undefined>(() => {
    return StorageService.getValue<AuthToken>(StorageKey.AuthToken);
  });

  const setToken = useCallback((token: AuthToken) => {
    StorageService.setValue<AuthToken>(StorageKey.AuthToken, token);
  }, []);

  useEffect(() => {
    const listener = StorageService.getInstance().addOnValueChangedListener((key: string) => {
      if (key !== StorageKey.AuthToken) {
        return;
      }

      setAuthToken(StorageService.getValue<AuthToken>(StorageKey.AuthToken));
    });

    return () => {
      listener.remove();
    };
  }, [setToken]);

  const authenticate = useCallback(async (user: User) => {
    // Bugsnag 에 사용자 정보를 설정한다.
    Bugsnag.setUser(`${user.id}`, user?.email ?? '', user.nickname);

    // Amplitude 에 사용자 정보를 설정한다.
    try {
      setUserId(`${user.id}`);
      const identifyObj = new Identify();
      if (user.email) {
        identifyObj.set('email', user.email);
      }
      identifyObj.set('nickname', user.nickname);
      await identify(identifyObj).promise;
    } catch (error) {
      Bugsnag.notify({ name: 'Amplitude', message: 'Failed to set user info' }, event => {
        event.addMetadata('Error Info', { message: (error as any)?.message ?? 'Unknown' });
      });
    }

    // OneSignal 에 사용자 정보를 설정한다.
    OneSignal.login(`${user.id}`);
  }, []);

  const signup = useCallback(
    async (params: AuthParams) => {
      try {
        const auth = await AuthAPI.signUp(params);
        const { token, user } = auth;

        track(LoggingEvents.CompletedSingup, {
          'account type': params.provider.toLowerCase(),
          'signup date': dayjs(user.joinedAt).format('YYYY-MM-DD'),
        });

        setToken(token);
        queryClient.setQueryData<User | undefined>(queries.users.me.queryKey, () => user);

        await authenticate(user);

        return auth;
      } catch (e) {
        throw e;
      }
    },
    [setToken, queryClient, authenticate],
  );

  const loginWithCredential = useCallback(
    async (params: AuthParams) => {
      try {
        const auth = await AuthAPI.signIn(params);

        if (auth.exist) {
          setToken(auth.token);
          queryClient.setQueryData<User | undefined>(queries.users.me.queryKey, auth.user);

          await authenticate(auth.user);
        }

        return auth;
      } catch (e) {
        throw e;
      }
    },
    [setToken, queryClient, authenticate],
  );

  const loginWithToken = useCallback(async () => {
    try {
      // 1. storage 에서 토큰을 가져온다.
      if (!authToken) {
        setAppFlow('authentication');
        return;
      }

      // 2. refreshToken 이 만료되면 사용자를 logout 시킨다.
      if (dayjs().isAfter(dayjs(authToken.refreshTokenExpiresAt * 1000))) {
        throw new Error('refreshToken is expired');
      }

      // 3. accessToken 이 만료 3시간 전이라면 갱신을 시도한다.
      if (dayjs(authToken.accessTokenExpiresAt * 1000).diff(dayjs(), 'h') <= 3) {
        const newAuthToken = await AuthAPI.refreshToken(authToken);
        setToken(newAuthToken);
      }

      // 4. 사용자 정보를 가져온다.
      const user = await queryClient.fetchQuery<User, AxiosError<User>, User, QueryKeys['users']['me']['queryKey']>(
        queries.users.me,
      );

      await authenticate(user);

      setAppFlow('main');
    } catch (error) {
      Bugsnag.notify({ name: 'Login Error', message: (error as any)?.message ?? 'Unknown' });
      StorageService.remove(StorageKey.AuthToken);
      setAppFlow('authentication');
    }
  }, [authToken, authenticate, queryClient, setAppFlow, setToken]);

  const logout = useCallback(async () => {
    await AuthAPI.logout();

    StorageService.remove(StorageKey.AuthToken);

    WorkoutService.currentWorkoutId = undefined;

    resetWorkoutConfig();
    resetSearchHistory();

    setAppFlow('authentication');

    reset();

    queryClient.clear();

    OneSignal.logout();
  }, [queryClient, resetSearchHistory, resetWorkoutConfig, setAppFlow]);

  const deleteAccount = useCallback(async () => {
    await UserAPI.deleteUser();

    StorageService.remove(StorageKey.AuthToken);

    WorkoutService.currentWorkoutId = undefined;

    resetWorkoutConfig();
    resetSearchHistory();

    setAppFlow('authentication');

    reset();

    queryClient.clear();
    OneSignal.logout();
  }, [queryClient, resetSearchHistory, resetWorkoutConfig, setAppFlow]);

  return {
    token: authToken,
    setToken,
    loginWithCredential,
    loginWithToken,
    logout,
    signup,
    deleteAccount,
  };
};

export default useAuth;
