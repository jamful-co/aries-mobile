import RouteNames from '@constants/RouteNames';
import type { WebViewProps } from '@screens/webView';
import NavigationUtil from '@utils/NavigationUtil';

export function showWebView(params: WebViewProps): void {
  NavigationUtil.push(RouteNames.WebView, params);
}

export function showHealthConnectGuide(): void {
  NavigationUtil.push(RouteNames.HealthConnectGuide);
}
