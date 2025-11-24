import request from '@apis/request';
import type { AxiosResponse } from 'axios';

export enum AuthenticateProvider {
  Kakao = 'Kakao',
  Apple = 'Apple',
}

// API Path
const Path = {
  SIGN_IN_KAKAO: '/auth/v1/sign-in/kakao',
  SIGN_UP_KAKAO: '/auth/v1/sign-up/kakao',
  SIGN_IN_APPLE: '/auth/v1/sign-in/apple',
  SIGN_UP_APPLE: '/auth/v1/sign-up/apple',
  REFRESH_TOKEN: '/auth/v1/token',
  LOGOUT: '/auth/v1/log-out',
};

interface AuthParamsBase {
  idToken: string;
}

export interface AuthParamsKakao extends AuthParamsBase {
  provider: AuthenticateProvider.Kakao;
  accessToken: string;
  refreshToken: string;
  agreeMarketing?: boolean;
}

export interface AuthParamsApple extends AuthParamsBase {
  provider: AuthenticateProvider.Apple;
  code: string;
  agreeMarketing?: boolean;
}

export type AuthParams = AuthParamsApple | AuthParamsKakao;
type SignInResponse = ({ exist: true } & AuthToken & User) | AuthUserNotFound;
type SignInReturn = AuthUser | AuthUserNotFound;

/**
 * 외부 서비스에서 받은 idToken 을 가지고 로그인을 시도한다.
 *
 * @returns
 */
const signIn = (params: AuthParams): Promise<SignInReturn> => {
  const url = params.provider === AuthenticateProvider.Apple ? Path.SIGN_IN_APPLE : Path.SIGN_IN_KAKAO;
  return request.post<SignInResponse, AxiosResponse<SignInResponse>, AuthParams>(url, params).then(response => {
    const { exist } = response.data;

    if (!exist) {
      return {
        exist: false,
      };
    }

    const { accessToken, accessTokenExpiresAt, refreshToken, refreshTokenExpiresAt, ...user } = response.data;

    return {
      exist: true,
      token: {
        accessToken,
        accessTokenExpiresAt,
        refreshToken,
        refreshTokenExpiresAt,
      },
      user,
    };
  });
};

type SignUpResponse = { exist: true } & AuthToken & User;
type SignUpReturn = AuthUser;

/**
 * 외부 서비스에서 받은 idToken 을 가지고 가입을 시도한다.
 *
 * @returns
 */
const signUp = (params: AuthParams): Promise<SignUpReturn> => {
  const url = params.provider === AuthenticateProvider.Apple ? Path.SIGN_UP_APPLE : Path.SIGN_UP_KAKAO;
  return request.post<SignUpResponse, AxiosResponse<SignUpResponse>, AuthParams>(url, params).then(response => {
    const { accessToken, accessTokenExpiresAt, refreshToken, refreshTokenExpiresAt, ...user } = response.data;

    return {
      exist: true,
      token: {
        accessToken,
        accessTokenExpiresAt,
        refreshToken,
        refreshTokenExpiresAt,
      },
      user,
    };
  });
};

type RefreshTokenParams = {
  grantType?: string;
  refreshToken: string;
};

/**
 * Refresh Token 을 이용해서 인증 정보를 갱신한다.
 */
const refreshToken = (params: RefreshTokenParams) => {
  return request
    .post<AuthUser, AxiosResponse<AuthToken>, RefreshTokenParams>(Path.REFRESH_TOKEN, {
      grantType: params?.grantType ?? 'refreshToken',
      refreshToken: params.refreshToken,
    })
    .then(({ data }) => {
      return {
        accessToken: data.accessToken,
        accessTokenExpiresAt: data.accessTokenExpiresAt,
        refreshToken: data.refreshToken,
        refreshTokenExpiresAt: data.refreshTokenExpiresAt,
      };
    });
};

const logout = () => {
  return request.post<{}, AxiosResponse<{}>>(Path.LOGOUT).then(response => response.data);
};

export default { signIn, signUp, refreshToken, logout };
