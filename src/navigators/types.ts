import type { CompositeScreenProps, NavigatorScreenParams } from '@react-navigation/native';
import type { StackScreenProps } from '@react-navigation/stack';
import type { WebViewProps } from '@screens/webView';
import type RouteNames from 'src/constants/RouteNames';
import type { BottomTabScreenProps } from '@react-navigation/bottom-tabs';

export type RootStackParamList = {
  [RouteNames.MainStack]: NavigatorScreenParams<MainStackParamList>;
  [RouteNames.AuthStack]: NavigatorScreenParams<AuthStackParamList>;
  [RouteNames.OnboardingStack]: NavigatorScreenParams<OnboardingStackParamList>;
  [RouteNames.Loading]: undefined;
};

export type RootStackScreenProps<T extends keyof RootStackParamList> = StackScreenProps<RootStackParamList, T>;

export type AuthStackParamList = {
  [RouteNames.Landing]: undefined;
  [RouteNames.AgreementWebView]: WebViewProps;
};

export type AuthStackScreenProps<T extends keyof AuthStackParamList> = CompositeScreenProps<
  StackScreenProps<AuthStackParamList, T>,
  RootStackScreenProps<keyof RootStackParamList>
>;

export type OnboardingStackParamList = {
  [RouteNames.HealthConnenct]: undefined;
  [RouteNames.UserInfoForm]:
    | {
        gender: UserGenerType | null;
        age: number | null;
        weight: number | null;
      }
    | undefined;
  [RouteNames.WorkoutGoal]: undefined;
};

export type OnboardingStackScreenProps<T extends keyof OnboardingStackParamList> = CompositeScreenProps<
  StackScreenProps<OnboardingStackParamList, T>,
  RootStackScreenProps<keyof RootStackParamList>
>;

export type MainStackParamList = {
  [RouteNames.MainTab]: NavigatorScreenParams<MainTabParamList>;
  [RouteNames.Workout]: {
    courseId?: number;
    initialPosition: [number, number]; // longitude, latitude
  };
  [RouteNames.Summary]: {
    workoutId: number;
  };
  [RouteNames.Profile]: undefined;
  [RouteNames.Settings]: undefined;
  [RouteNames.WebView]: WebViewProps;
  [RouteNames.HealthConnectGuide]: undefined;
  [RouteNames.WorkoutDetail]: {
    workoutId: number;
  };
  [RouteNames.WorkoutEdit]: {
    workoutId: number;
  };
  [RouteNames.WorkoutShare]: {
    workoutId: number;
    canGoBack: boolean;
  };
  [RouteNames.WorkoutRouteMap]: {
    workoutId: number;
  };
  [RouteNames.Developer]: undefined;
  [RouteNames.DeviceInfo]: undefined;
  [RouteNames.SVGCollection]: undefined;
  [RouteNames.FontTest]: undefined;
  [RouteNames.WorkoutImport]: undefined;
  [RouteNames.Gallery]: {
    initialIndex: number;
    images: string[];
  };
  [RouteNames.DeviceConnection]: undefined;
  [RouteNames.Notification]: undefined;
  [RouteNames.Laboratory]: undefined;
  [RouteNames.WorkoutVideo]: {
    videoUrl: string;
    horizontal: boolean;
  };
  [RouteNames.OutdoorRace]: {
    title: string;
    raceType?: OutdoorRaceType;
  };
  [RouteNames.VoiceGuide]: undefined;
  [RouteNames.LimitedLibary]: {
    selectedImages: string[];
    onSelected: (photos: ImageInfo[]) => void;
  };
  [RouteNames.AreaDetail]: {
    areaId: number;
  };
  [RouteNames.CourseDetail]: {
    courseId: number;
  };
  [RouteNames.CourseFlyover]: {
    courseId: number;
  };
  [RouteNames.CarouselGallery]: {
    initialIndex?: number;
    photoUrls: string[];
  };
  [RouteNames.GridGallery]: {
    type: 'area' | 'course';
    id: number;
  };
  [RouteNames.CourseMap]: {
    courseId: number;
  };
  [RouteNames.AreaMap]: {
    areaId: number;
    replace?: boolean;
  };
  [RouteNames.CourseReport]: undefined;
};

export type MainStackScreenProps<T extends keyof MainStackParamList> = CompositeScreenProps<
  StackScreenProps<MainStackParamList, T>,
  RootStackScreenProps<keyof RootStackParamList>
>;

export type MainTabParamList = {
  [RouteNames.Home]: undefined;
  [RouteNames.CourseStack]: NavigatorScreenParams<CourseStackParamList>;
  [RouteNames.Bookmark]: undefined;
  [RouteNames.Settings]: undefined;
};

export type MainTabScreenProps<T extends keyof MainTabParamList> = CompositeScreenProps<
  BottomTabScreenProps<MainTabParamList, T>,
  MainStackScreenProps<keyof MainStackParamList>
>;

export type CourseStackParamList = {
  [RouteNames.Course]: undefined;
  [RouteNames.Search]: {
    areaId?: number;
    courseId?: number;
  };
};

export type CourseStackScreenProps<T extends keyof CourseStackParamList> = CompositeScreenProps<
  StackScreenProps<CourseStackParamList, T>,
  MainTabScreenProps<keyof MainTabParamList>
>;

declare global {
  namespace ReactNavigation {
    interface RootParamList extends RootStackParamList {}
  }
}
