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
import Group from '@svgs/Group';
import Locked from '@svgs/Locked';
import { tr } from '@utils/intl';

export interface OptionSheetMethods {
  open: () => void;
  close: () => void;
}

interface Props {
  isPublic: boolean;
  setIsPublic: (isPublic: boolean) => void;
}

const itemHeight = sp(42);
const itemSize = 2;

const OptionSheet: ForwardRefRenderFunction<OptionSheetMethods, Props> = ({ isPublic, setIsPublic }, ref) => {
  const insets = useSafeAreaInsets();
  const sheetRef = useRef<BottomSheetModal>(null);

  const snapPoints = useMemo(() => {
    return [itemHeight * itemSize + sp(24) + insets.bottom + sp(24)];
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

  const handleItemPress = (value: boolean) => () => {
    setIsPublic(value);
    closeSheet();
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
        <Touchable style={styles.item} onPress={handleItemPress(false)}>
          <Locked color={isPublic ? Colors.COOL_GREY_50 : Colors.PRIMARY_BLUE} />
          <Text style={[styles.itemLabel, !isPublic && { color: Colors.PRIMARY_BLUE }]}>
            {tr('workout.edit.private.access')}
          </Text>
        </Touchable>

        <Touchable style={styles.item} onPress={handleItemPress(true)}>
          <Group color={isPublic ? Colors.PRIMARY_BLUE : Colors.COOL_GREY_50} />
          <Text style={[styles.itemLabel, isPublic && { color: Colors.PRIMARY_BLUE }]}>
            {tr('workout.edit.public.access')}
          </Text>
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
    marginLeft: sp(14),
  },
});

export default forwardRef(OptionSheet);
