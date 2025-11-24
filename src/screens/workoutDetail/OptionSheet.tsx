import Touchable from '@components/Touchable';
import Colors from '@constants/Colors';
import Fonts from '@constants/Fonts';
import type { BottomSheetBackdropProps } from '@gorhom/bottom-sheet';
import { BottomSheetBackdrop, BottomSheetModal } from '@gorhom/bottom-sheet';
import ChevronRight from '@svgs/ChevronRight';
import { sp } from '@utils/index';
import type { ForwardRefRenderFunction } from 'react';
import { forwardRef, useCallback, useImperativeHandle, useMemo, useRef } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import type { AxiosError } from 'axios';
import usePopup from '@hooks/usePopup';
import WorkoutAPI from '@apis/WorkoutAPI';
import { useNavigation } from '@react-navigation/native';
import RouteNames from '@constants/RouteNames';
import type { MainStackScreenProps } from '@navigators/types';
import useQueryRefresh from '@hooks/useQueryRefresh';
import { queries } from '@queries/index';
import { tr } from '@utils/intl';

export interface OptionSheetMethods {
  open: () => void;
  close: () => void;
}

interface Props {
  workoutId: number;
}

const itemHeight = sp(42);
const itemSize = 2;

const OptionSheet: ForwardRefRenderFunction<OptionSheetMethods, Props> = ({ workoutId }, ref) => {
  const insets = useSafeAreaInsets();
  const sheetRef = useRef<BottomSheetModal>(null);
  const popup = usePopup();
  const navigation = useNavigation<MainStackScreenProps<RouteNames.WorkoutDetail>['navigation']>();
  const queryClient = useQueryClient();
  const { removeWorkoutItemFromInfiniteQueries } = useQueryRefresh();

  const snapPoints = useMemo(() => {
    return [itemHeight * itemSize + sp(24) + insets.bottom + sp(24)];
  }, [insets.bottom]);

  const mutation = useMutation<{}, AxiosError<{}>>({
    mutationKey: ['delete-workout'],
    mutationFn: () => {
      return WorkoutAPI.deleteWorkout(workoutId);
    },
    onSuccess: () => {
      queryClient.removeQueries({ queryKey: queries.workouts.detail(workoutId).queryKey, exact: true });
      removeWorkoutItemFromInfiniteQueries(workoutId);
      navigation.goBack();
    },
    onError: () => {
      popup.open({
        title: tr('popup.delete.workout.error.title'),
        message: tr('popup.delete.workout.error.message'),
        buttons: [{ text: tr('popup.button.ok'), isActive: true }],
      });
    },
  });

  const openSheet = () => {
    sheetRef.current?.present();
  };

  const closeSheet = () => {
    sheetRef.current?.dismiss();
  };

  useImperativeHandle(
    ref,
    () => {
      return {
        open: openSheet,
        close: closeSheet,
      };
    },
    [],
  );

  const handleWorkoutEditPress = () => {
    closeSheet();

    navigation.navigate(RouteNames.WorkoutEdit, { workoutId });
  };

  const handleDeleteWorkoutPress = () => {
    closeSheet();

    popup.open({
      title: tr('popup.delete.workout.confirm.title'),
      message: tr('popup.delete.workout.confirm.message'),
      buttons: [
        {
          text: tr('popup.button.delete.workout'),
          isActive: true,
          onPress: mutation.mutate,
        },
        {
          text: tr('popup.button.cancel'),
        },
      ],
    });
  };

  const renderBackdrop = useCallback((props: BottomSheetBackdropProps) => {
    return <BottomSheetBackdrop {...props} disappearsOnIndex={-1} appearsOnIndex={0} />;
  }, []);

  return (
    <BottomSheetModal
      ref={sheetRef}
      index={0}
      backgroundStyle={styles.background}
      snapPoints={snapPoints}
      handleComponent={null}
      backdropComponent={renderBackdrop}>
      <View style={styles.contentContainer}>
        <Touchable style={styles.item} onPress={handleWorkoutEditPress}>
          <Text style={styles.itemLabel}>{tr('workout.detail.option.edit')}</Text>
          <ChevronRight size={16} color={Colors.COOL_GREY_50} />
        </Touchable>

        <Touchable style={styles.item} onPress={handleDeleteWorkoutPress}>
          <Text style={[styles.itemLabel, { color: Colors.WARNING }]}>{tr('workout.detail.option.delete')}</Text>
        </Touchable>
      </View>
    </BottomSheetModal>
  );
};

const styles = StyleSheet.create({
  contentContainer: {
    paddingTop: sp(24),
    paddingHorizontal: sp(24),
  },

  background: {
    borderRadius: sp(32),
  },

  item: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingBottom: sp(18),
  },

  itemLabel: {
    ...Fonts.b1M,
    color: Colors.PRIMARY_DARK_BLUE,
    flex: 1,
  },
});

export default forwardRef(OptionSheet);
