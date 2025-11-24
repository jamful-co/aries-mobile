import request from '@apis/request';
import type { AxiosResponse } from 'axios';

// API Path
const Path = {
  ME: '/user/v1/me',
  PROFILE_IMAGE: '/user/v1/me/profile/upload-urls',
  TERM_AGREEMENTS: '/term-agreements/v1/me/term-agreements',
};

/**
 * 외부 서비스에서 받은 idToken 을 가지고 로그인을 시도한다.
 */
const updateUser = (params: Partial<User>) => {
  return request.patch<User, AxiosResponse<User>, Partial<User>>(Path.ME, params).then(response => response.data);
};

/**
 * 외부 서비스에서 받은 idToken 을 가지고 가입을 시도한다.
 */
const getUser = () => {
  return request.get<User, AxiosResponse<User>>(Path.ME).then(response => response.data);
};

/**
 * 서비스를 탈퇴하고 사용자 정보를 삭제
 */
const deleteUser = (): Promise<void> => {
  return request.delete<void, AxiosResponse<void>>(Path.ME).then(response => response.data);
};

interface UserImageUploadResponse {
  uploadUrl: string; // 실제 파일을 업로드할 때 사용할 url
  path: string; // 서버에 저장할 때 사용할 url
}

/**
 * 사용자 프로필 이믿지를 업로드할 URL 생성
 *
 * @see https://www.notion.so/Generate-thumbnail-upload-urlBody-Params-888f8c0d19614855b10bf0f71644d494
 */
const createProfileImageUploadUrl = (fileType: 'jpeg' | 'jpg' | 'png') => {
  return request
    .post<UserImageUploadResponse, AxiosResponse<UserImageUploadResponse>>(Path.PROFILE_IMAGE, {
      fileType,
    })
    .then(response => response.data);
};

export interface ServiceTerms {
  termId: number;
  userId: number;
  agreedAt: string;
  revokedAt: string | null;
  createdAt: string;
  updatedAt: number;
  isAgreed: boolean;
  isOptional: boolean;
  termKey: string;
}
const getServiceTerms = () => {
  return request
    .get<ServiceTerms[], AxiosResponse<ServiceTerms[]>>(Path.TERM_AGREEMENTS)
    .then(response => response.data);
};

export interface UpdateServiceTermsParams {
  termKey: string;
  isAgreed: boolean;
}

const updateServiceTerms = (params: UpdateServiceTermsParams) => {
  return request
    .post<ServiceTerms, AxiosResponse<ServiceTerms>, UpdateServiceTermsParams>(Path.TERM_AGREEMENTS, params)
    .then(response => response.data);
};

export default {
  updateUser,
  getUser,
  deleteUser,
  createProfileImageUploadUrl,
  getServiceTerms,
  updateServiceTerms,
};
