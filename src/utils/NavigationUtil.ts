import { CommonActions, createNavigationContainerRef, StackActions } from '@react-navigation/native';
import type { NavigationState, PartialState } from '@react-navigation/routers';
import _ from 'lodash';
import RouteNames from '@constants/RouteNames';

export const navigationRef = createNavigationContainerRef();

class NavigationUtil {
  getRef = () => {
    return navigationRef.current;
  };

  reset = (state: PartialState<NavigationState>): void => {
    navigationRef.current?.reset(state);
  };

  navigate = (name: RouteNames, params?: object, key?: string): void => {
    this.closeLoadingScreen();

    navigationRef.current?.dispatch(
      CommonActions.navigate({
        name,
        key,
        params,
      }),
    );
  };

  replace = (routeName: RouteNames, params?: object): void => {
    this.closeLoadingScreen();
    navigationRef.current?.dispatch(StackActions.replace(routeName, params));
  };

  push = (name: RouteNames, params?: object): void => {
    this.closeLoadingScreen();
    navigationRef.current?.dispatch(StackActions.push(name, params));
  };

  pop = (count?: number): void => {
    this.closeLoadingScreen();
    navigationRef.current?.dispatch(StackActions.pop(count));
  };

  popToTop = (): void => {
    if (!navigationRef.current?.canGoBack()) {
      return;
    }

    navigationRef.current?.dispatch(StackActions.popToTop());
  };

  goBack = (num = 1): void => {
    this.closeLoadingScreen();

    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    for (const index of _.times(num)) {
      navigationRef.current?.dispatch(CommonActions.goBack());
    }
  };

  setParams = (options: { key?: string; params: object }): void => {
    navigationRef.current?.dispatch({
      ...CommonActions.setParams(options.params),
      source: options.key,
    });
  };

  /**
   * 로딩 화면을 띄웁니다.
   */
  openLoadingScreen = (): void => {
    this.closeLoadingScreen();
    this.navigate(RouteNames.Loading);
  };

  /**
   * 로딩 화면을 닫습니다.
   */
  closeLoadingScreen = (): void => {
    const currentRoute = navigationRef.current?.getCurrentRoute();
    if (currentRoute?.name !== RouteNames.Loading) {
      return;
    }

    navigationRef.current?.dispatch(CommonActions.goBack());
  };
}

export default new NavigationUtil();
