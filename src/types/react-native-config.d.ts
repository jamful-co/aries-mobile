declare module 'react-native-config' {
  export interface NativeConfig {
    APP_ID: string;
    APP_ENV: 'development' | 'production';
    API_HOST: string;
    CDN_HOST: string;
    MAPBOX_DOWNLOADS_TOKEN: string;
    MAPBOX_ACCESS_TOKEN: string;
    MAPBOX_STYLE_URL: string;
    FACEBOOK_APP_ID: string;
    AMPLITUDE_API_KEY: string;
    WEB_HOST: string;
    ONE_SIGNAL_APP_ID: string;
  }
  export const Config: NativeConfig;
  export default Config;
}
