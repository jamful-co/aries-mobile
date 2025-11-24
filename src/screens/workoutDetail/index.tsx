import RouteNames from '@constants/RouteNames';
import { View } from 'react-native';
import type { MainStackScreenProps } from '@navigators/types';
import type { Workout } from '@apis/WorkoutAPI';
import { useQuery } from '@tanstack/react-query';
import styles from './styles';
import Loading from '@components/Loading';
import Button from '@components/Button';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import More from '@svgs/More';
import Touchable from '@components/Touchable';
import Colors from '@constants/Colors';
import { useEffect, useRef } from 'react';
import type { OptionSheetMethods } from '@screens/workoutDetail/OptionSheet';
import OptionSheet from '@screens/workoutDetail/OptionSheet';
import usePopup from '@hooks/usePopup';
import type { AxiosError } from 'axios';
import type { PopupInfo } from '@components/Popup/PopupContext';
import Content from '@screens/workoutDetail/Content';
import { track } from '@amplitude/analytics-react-native';
import LoggingEvents from '@constants/LoggingEvents';
import type { QueryKeys } from '@queries/index';
import { queries } from '@queries/index';
import { tr } from '@utils/intl';

const WorkoutDetailScreen = ({ navigation, route }: MainStackScreenProps<RouteNames.WorkoutDetail>): JSX.Element => {
  const insets = useSafeAreaInsets();
  const sheetRef = useRef<OptionSheetMethods>(null);
  const popup = usePopup();

  useEffect(() => {
    navigation.setOptions({
      headerRight: () => {
        return (
          <Touchable
            style={styles.headerRight}
            onPress={() => {
              sheetRef.current?.open();
            }}>
            <More color={Colors.BLACK} />
          </Touchable>
        );
      },
    });
  }, [navigation, route.key]);

  const { data, isSuccess, error, refetch } = useQuery<
    Workout,
    AxiosError<Workout>,
    Workout,
    QueryKeys['workouts']['detail']['queryKey']
  >(queries.workouts.detail(route.params.workoutId));

  useEffect(() => {
    if (!error) {
      return;
    }

    const popupInfo: PopupInfo = {
      title: tr('popup.unknown.error.title'),
      message: tr('popup.unknown.error.message'),
      alignButtons: 'horizontal',
      buttons: [
        {
          text: tr('popup.button.goback'),
          onPress: navigation.goBack,
        },
        {
          text: tr('popup.button.retry'),
          isActive: true,
          onPress: refetch,
        },
      ],
    };

    if (error.response?.status === 404) {
      popupInfo.message = tr('popup.no.workout.message');
      popupInfo.buttons = [
        {
          text: tr('popup.button.ok'),
          isActive: true,
          onPress: navigation.goBack,
        },
      ];
    }

    popup.open(popupInfo);
  }, [error, navigation, popup, refetch]);

  // TODO: 에러는 나중에 별도로 처리 예정
  if (!isSuccess) {
    return (
      <View style={styles.loadingContainer}>
        <Loading />
      </View>
    );
  }

  const handleConfirmPress = () => {
    track(LoggingEvents.StartedSharingWorkout);
    navigation.navigate(RouteNames.WorkoutShare, { workoutId: data.id, canGoBack: true });
  };

  return (
    <>
      <View style={[styles.container, { paddingBottom: insets.bottom }]}>
        <Content workout={data} />

        <Button style={styles.shareButton} onPress={handleConfirmPress}>
          {tr('button.workout.share')}
        </Button>
      </View>

      <OptionSheet ref={sheetRef} workoutId={route.params.workoutId} />
    </>
  );
};

export default WorkoutDetailScreen;
