import Loading from '@components/Loading';
import { sp } from '@utils/index';
import React, { useRef } from 'react';
import { Linking, Platform, StyleSheet, View } from 'react-native';
import type { WebViewNavigation } from 'react-native-webview';
import WebView from 'react-native-webview';
import { withForwardedNavigationParams } from 'react-navigation-props-mapper';

export interface WebViewProps {
  url: string;
  title?: string;
}

const WebViewScreen = ({ url }: WebViewProps): JSX.Element => {
  const webviewRef = useRef<WebView>(null);

  const renderLoading = (): JSX.Element => {
    return (
      <View style={styles.loadingContainer}>
        <Loading thickness={sp(4)} gradation={true} />
      </View>
    );
  };

  const handleNavigationStateChange = (event: WebViewNavigation) => {
    if (Platform.OS === 'android') {
      return;
    }

    let openUrl = false;
    const { hostname, pathname } = new URL(event.url);

    if (hostname.includes('peak') || hostname.includes('lusiolabs')) {
      if (pathname.includes('cctv')) {
        openUrl = true;
      }
    } else {
      openUrl = true;
    }

    if (openUrl) {
      webviewRef.current?.stopLoading();
      webviewRef.current?.goBack();
      Linking.openURL(event.url).catch(() => {});
      return;
    }
  };

  return (
    <View style={styles.container}>
      <WebView
        ref={webviewRef}
        style={styles.webview}
        source={{ uri: url }}
        startInLoadingState={true}
        renderLoading={renderLoading}
        javaScriptEnabled={true}
        onNavigationStateChange={handleNavigationStateChange}
        allowsFullscreenVideo={true}
        decelerationRate={'normal'}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },

  webview: {
    backgroundColor: 'transparent',
  },

  loadingContainer: {
    position: 'absolute',
    flex: 1,
    width: '100%',
    height: '100%',
    alignItems: 'center',
    justifyContent: 'center',
  },
});

export default withForwardedNavigationParams<WebViewProps>()(WebViewScreen);
