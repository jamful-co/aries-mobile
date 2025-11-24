if (__DEV__) {
  import('./ReactotronConfig');
}
import 'react-native-url-polyfill/auto';
import { AppRegistry, LogBox, Text, TextInput } from 'react-native';
import Root from './src/Root';
import HeadlessTask from './src/HeadlessTask';
import { name as appName } from './app.json';

// polyfill
import '@formatjs/intl-locale/polyfill';
import '@formatjs/intl-pluralrules/polyfill';
import '@formatjs/intl-pluralrules/locale-data/ko';
import '@formatjs/intl-getcanonicallocales/polyfill';
import '@formatjs/intl-numberformat/polyfill';
import '@formatjs/intl-numberformat/locale-data/ko';

LogBox.ignoreLogs([
  'Non-serializable values were found in the navigation state',
  '`flexWrap: `wrap`` is not supported with the `VirtualizedList` components.' +
    'Consider using `numColumns` with `FlatList` instead',
]);

Text.defaultProps = {
  ...Text.defaultProps,
  maxFontSizeMultiplier: 1,
};

TextInput.defaultProps = {
  ...TextInput.defaultProps,
  maxFontSizeMultiplier: 1,
};

AppRegistry.registerComponent(appName, () => Root);
AppRegistry.registerHeadlessTask('NotificationHeadlessTask', () => HeadlessTask);
