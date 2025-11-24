// react-native-compass-heading의 1.5.0 버전에서 index.d.ts 파일이 누락되어 컴파일 에러 발생.
// 1.4.2 버전 파일에서 복사해옴.
declare module 'react-native-compass-heading' {
  export const start: (
    threshold: number,
    callback: ({ heading: number, accuracy: number }) => void,
  ) => Promise<boolean>;

  export const stop: () => Promise<void>;

  export const hasCompass: () => Promise<boolean>;
}
