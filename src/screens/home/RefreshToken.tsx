import AuthAPI from '@apis/AuthAPI';
import Bugsnag from '@bugsnag/react-native';
import useAuth from '@hooks/useAuth';
import { useQuery } from '@tanstack/react-query';
import type { AxiosError } from 'axios';
import dayjs from 'dayjs';
import { useEffect, useState } from 'react';

const refetchInterval = 30 * 60 * 1000; // 30 minutes

const RefreshToken = () => {
  const [ready, setReady] = useState(false);
  const { token, setToken } = useAuth();

  useEffect(() => {
    setTimeout(() => {
      setReady(true);
    }, refetchInterval);
  }, []);

  const { data, isSuccess, error } = useQuery<AuthToken | undefined, AxiosError<AuthToken>>({
    queryKey: ['silent-refresh'],
    queryFn: () => {
      if (!token || dayjs(token.accessTokenExpiresAt * 1000).diff(dayjs(), 'h') > 3) {
        return token;
      }

      return AuthAPI.refreshToken(token);
    },
    retry: false,
    refetchInterval,
    refetchIntervalInBackground: true,
    enabled: ready && !!token,
  });

  useEffect(() => {
    if (!error) {
      return;
    }

    Bugsnag.notify({ name: 'Refresh Token', message: 'Failed to refresh access token' }, event => {
      event.addMetadata('Error Info', error.toJSON());
    });
  }, [error]);

  useEffect(() => {
    if (!isSuccess || !data) {
      return;
    }

    setToken(data);
  }, [data, isSuccess, setToken]);

  return null;
};

export default RefreshToken;
