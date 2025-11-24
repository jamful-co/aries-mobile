import Touchable from '@components/Touchable';
import Colors from '@constants/Colors';
import Fonts from '@constants/Fonts';
import type { BottomSheetBackdropProps } from '@gorhom/bottom-sheet';
import { BottomSheetBackdrop, BottomSheetModal } from '@gorhom/bottom-sheet';
import { sp } from '@utils/index';
import type { ForwardRefRenderFunction } from 'react';
import { forwardRef, useCallback, useImperativeHandle, useMemo, useRef } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import usePopup from '@hooks/usePopup';
import WorkoutAPI from '@apis/WorkoutAPI';
import useQueryRefresh from '@hooks/useQueryRefresh';
import { useQueryClient } from '@tanstack/react-query';
import { queries } from '@queries/index';
import { tr } from '@utils/intl';

export interface OptionSheetMethods {
  open: () => void;
  close: () => void;
}

interface Props {
  workoutId: number;
  resourceId: number;
}

const itemHeight = sp(63);
const itemSize = 1;

const OptionSheet: ForwardRefRenderFunction<OptionSheetMethods, Props> = ({ workoutId, resourceId }, ref) => {
  const insets = useSafeAreaInsets();
  const sheetRef = useRef<BottomSheetModal>(null);
  const popup = usePopup();
  const queryClient = useQueryClient();
  const { refreshInfiniteQuery } = useQueryRefresh();

  const snapPoints = useMemo(() => {
    return [sp(24) + itemHeight * itemSize + insets.bottom + sp(24)];
  }, [insets.bottom]);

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

  const handleDeleteWorkoutVideoPress = () => {
    closeSheet();

    popup.open({
      title: tr('popup.delete.video.title'),
      message: tr('popup.delete.video.message'),
      buttons: [
        {
          text: tr('popup.button.delete'),
          isActive: true,
          onPress: async () => {
            try {
              await WorkoutAPI.deleteWorkoutResource({ workoutId, resourceId });
              queryClient.invalidateQueries({ queryKey: queries.workouts.detail(workoutId).queryKey });
              refreshInfiniteQuery(['home-feed']);
            } catch {
              popup.open({
                title: tr('popup.delete.retry.title'),
                message: tr('popup.delete.retry.message'),
                buttons: [{ text: tr('popup.button.ok'), isActive: true }],
              });
            }
          },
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
        <Touchable style={styles.item} onPress={handleDeleteWorkoutVideoPress}>
          <Text style={styles.itemLabel}>{tr('share.option.delete.video')}</Text>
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
    paddingBottom: sp(42),
  },

  itemLabel: {
    ...Fonts.b1M,
    color: Colors.WARNING,
    flex: 1,
  },
});

export default forwardRef(OptionSheet);
