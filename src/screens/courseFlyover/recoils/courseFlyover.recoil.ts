import { atom } from 'recoil';

export type showAndroidPerformaceAlert = boolean;

export const courseFlyoverState = atom<showAndroidPerformaceAlert>({
  key: 'CourseFlyoverAlert',
  default: true,
});
