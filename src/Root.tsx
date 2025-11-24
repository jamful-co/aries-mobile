import React from 'react';
import { SafeAreaProvider, initialWindowMetrics } from 'react-native-safe-area-context';
import { ReactotronRecoilRoot } from 'reactotron-recoil';
import App from './App';
import { QueryClientProvider } from '@tanstack/react-query';
import { DatabaseProvider } from '@nozbe/watermelondb/react';
import database from '@services/DatabaseService';
import { RawIntlProvider } from 'react-intl';
import intl from '@utils/intl';
import { Platform, UIManager } from 'react-native';
import queryClient from '@utils/queryClient';

if (Platform.OS === 'android' && UIManager.setLayoutAnimationEnabledExperimental) {
  UIManager.setLayoutAnimationEnabledExperimental(true);
}

function Root(): JSX.Element {
  return (
    <ReactotronRecoilRoot>
      <RawIntlProvider value={intl}>
        <DatabaseProvider database={database}>
          <QueryClientProvider client={queryClient}>
            <SafeAreaProvider initialMetrics={initialWindowMetrics}>
              <App />
            </SafeAreaProvider>
          </QueryClientProvider>
        </DatabaseProvider>
      </RawIntlProvider>
    </ReactotronRecoilRoot>
  );
}

export default Root;
