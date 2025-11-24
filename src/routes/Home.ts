import RouteNames from '@constants/RouteNames';
import NavigationUtil from '@utils/NavigationUtil';
import type { WebViewProps } from '@screens/webView';

export function showHome(): void {
  NavigationUtil.navigate(RouteNames.Home);
}

export function showWebView(params: WebViewProps): void {
  NavigationUtil.push(RouteNames.WebView, params);
}
