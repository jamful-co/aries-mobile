module.exports = {
  presets: ['module:@react-native/babel-preset'],
  plugins: [
    [
      '@babel/plugin-proposal-decorators',
      {
        legacy: true,
      },
    ],
    [
      'module-resolver',
      {
        root: ['./'],
        alias: {
          '@images': './assets/images',
          '@components': './src/components',
          '@constants': './src/constants',
          '@navigators': './src/navigators',
          '@screens': './src/screens',
          '@services': './src/services',
          '@utils': './src/utils',
          '@svgs': './src/svgs',
          '@apis': './src/apis',
          '@recoils': './src/recoils',
          '@routes': './src/routes',
          '@hooks': './src/hooks',
          '@animations': './assets/animations',
          '@assets': './assets',
          '@queries': './src/queries',
        },
      },
    ],
    'react-native-reanimated/plugin',
  ],
};
