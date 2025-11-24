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
import Check from '@svgs/Check';
import { tr } from '@utils/intl';

export interface OptionSheetMethods {
  open: () => void;
  close: () => void;
}

interface Props {
  order: OutdoorRaceScheduleOrder;
  setOrder: (order: OutdoorRaceScheduleOrder) => void;
}

const itemHeight = sp(42);
const itemSize = 2;

const OptionSheet: ForwardRefRenderFunction<OptionSheetMethods, Props> = ({ order, setOrder }, ref) => {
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

  const handleItemPress = (newOrder: OutdoorRaceScheduleOrder) => () => {
    setOrder(newOrder);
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
        <Touchable style={styles.item} onPress={handleItemPress('start')}>
          <Check size={24} color={order === 'start' ? Colors.PRIMARY_BLUE : Colors.COOL_GREY_50} />
          <Text style={[styles.itemLabel, order === 'start' && { color: Colors.PRIMARY_BLUE }]}>
            {tr('outdoor.filter.start')}
          </Text>
        </Touchable>

        <Touchable style={styles.item} onPress={handleItemPress('register')}>
          <Check size={24} color={order === 'register' ? Colors.PRIMARY_BLUE : Colors.COOL_GREY_50} />
          <Text style={[styles.itemLabel, order === 'register' && { color: Colors.PRIMARY_BLUE }]}>
            {tr('outdoor.filter.registration')}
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
