import { NativeModules } from 'react-native';
import Reactotron from 'reactotron-react-native';
import mmkvPlugin from 'reactotron-react-native-mmkv';
import StorageService from '@services/StorageService';
import { reactotronRecoil } from 'reactotron-recoil';

let scriptHostname;
if (__DEV__) {
  const scriptURL = NativeModules.SourceCode.scriptURL;
  scriptHostname = scriptURL.split('://')[1].split(':')[0];
}

Reactotron.configure({ name: 'Peak', host: scriptHostname }) // controls connection & communication settings
  .useReactNative() // add all built-in react native plugins
  .use(mmkvPlugin({ storage: StorageService.getInstance() }))
  .use(reactotronRecoil())
  .connect(); // let's connect!

console.tron = Reactotron;
