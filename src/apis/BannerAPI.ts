import request from '@apis/request';
import type { AxiosResponse } from 'axios';

// API Path
const Path = {
  BANNERS: '/banner/v1/banners',
};

export interface Banner {
  id: number;
  title: string;
  subTitle: string;
  pageTitle: string;
  imagePath: string;
  linkType: string;
  linkUrl: string;
}

const getHomeBanners = () => {
  return request.get<User, AxiosResponse<Banner[]>>(Path.BANNERS).then(response => response.data);
};

export default {
  getHomeBanners,
};
