import RouteNames from '@constants/RouteNames';
import type { WebViewProps } from '@screens/webView';
import NavigationUtil from '@utils/NavigationUtil';

export function showAgreementWebView(params: WebViewProps): void {
  NavigationUtil.push(RouteNames.AgreementWebView, params);
}
