import Touchable from '@components/Touchable';
import Colors from '@constants/Colors';
import Fonts from '@constants/Fonts';
import type { BottomSheetBackdropProps } from '@gorhom/bottom-sheet';
import { BottomSheetBackdrop, BottomSheetModal } from '@gorhom/bottom-sheet';
import { sp } from '@utils/index';
import type { ForwardRefRenderFunction } from 'react';
import { forwardRef, useCallback, useImperativeHandle, useMemo, useRef } from 'react';
import { Linking, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import PhotoService from '@services/PhotoService';
import { tr } from '@utils/intl';

export interface OptionSheetMethods {
  open: () => void;
  close: () => void;
}

const itemHeight = sp(42);
const itemSize = 2;

const OptionSheet: ForwardRefRenderFunction<OptionSheetMethods, {}> = (_, ref) => {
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

  const handleOpenPickerPress = () => {
    PhotoService.openLimitedLibraryPicker();
    closeSheet();
  };

  const handleOpenAppSettingsPress = () => {
    Linking.openSettings();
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
        <Touchable style={styles.item} onPress={handleOpenPickerPress}>
          <Text style={styles.itemLabel}>{tr('limited.option.select.more')}</Text>
        </Touchable>

        <Touchable style={styles.item} onPress={handleOpenAppSettingsPress}>
          <Text style={[styles.itemLabel, { color: Colors.PRIMARY_BLUE }]}>{tr('limited.option.change.setting')}</Text>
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
