import type { PopupContext, PopupInfo } from './PopupContext';
import Touchable from '@components/Touchable';
import Colors from '@constants/Colors';
import Fonts from '@constants/Fonts';
import useBackHandler from '@hooks/useBackHandler';
import { sp } from '@utils/index';
import type { Ref } from 'react';
import { Fragment, forwardRef, useCallback, useImperativeHandle, useState } from 'react';
import type { StyleProp, ViewStyle } from 'react-native';
import { Animated, LayoutAnimation, Platform, Pressable, StyleSheet, Text, View } from 'react-native';

export type PopupMethods = PopupContext;

const Popup = ({}, ref: Ref<PopupMethods>) => {
  const [popupInfo, setPopupInfo] = useState<PopupInfo | undefined>(undefined);

  const visible = !!popupInfo;

  const setAnimationConfig = useCallback((show: boolean) => {
    LayoutAnimation.configureNext({
      duration: 300,
      ...(show
        ? {
            create: { type: 'linear', property: 'opacity' },
          }
        : {
            delete: { type: 'linear', property: 'opacity' },
          }),
    });
  }, []);

  useImperativeHandle(
    ref,
    () => {
      return {
        open: (info: PopupInfo) => {
          setAnimationConfig(true);
          setPopupInfo(info);
        },
        close: () => {
          setAnimationConfig(false);
          setPopupInfo(undefined);
        },
      };
    },
    [setAnimationConfig],
  );

  /**
   * true: 여기서 처리하고 더 이상 처리하지 않음
   * false: 여기서 처리하지 않고 다른 곳에서 받아서 처리하도록 함
   */
  useBackHandler(() => {
    if (!visible) {
      return false;
    }

    return true;
  });

  const handleScrimPress = () => {
    if (!popupInfo?.enableScrimPressToClose) {
      return;
    }

    setAnimationConfig(false);
    setPopupInfo(undefined);
  };

  return (
    <View style={StyleSheet.absoluteFill} pointerEvents={visible ? 'auto' : 'none'}>
      {popupInfo ? (
        <Animated.View style={styles.container}>
          <Pressable style={StyleSheet.absoluteFill} onPress={handleScrimPress} />
          <View style={styles.popupContainer}>
            <View>
              <Text style={styles.title}>{popupInfo?.title ?? ''}</Text>

              <Text style={styles.message} lineBreakStrategyIOS={'hangul-word'}>
                {popupInfo?.message ?? ''}
              </Text>
            </View>

            <View
              style={{
                marginTop: sp(28),
                flexDirection: popupInfo?.alignButtons === 'horizontal' ? 'row' : 'column',
              }}>
              {popupInfo?.buttons.map(({ text, isActive = false, onPress }, index) => {
                const backgroundColor = isActive ? Colors.PRIMARY_BLUE : Colors.COOL_GREY_20;
                const color = isActive ? Colors.WHITE : Colors.PRIMARY_BLUE;
                const gapStyle = {
                  width: popupInfo.alignButtons === 'horizontal' ? sp(12) : 0,
                  height: popupInfo.alignButtons === 'horizontal' ? 0 : sp(10),
                };
                const buttonStyle: StyleProp<ViewStyle> = {
                  ...(popupInfo.alignButtons === 'horizontal' ? { flex: 1 } : { width: '100%' }),
                  backgroundColor,
                };

                return (
                  <Fragment key={`button-${index}`}>
                    <Touchable
                      style={[styles.button, buttonStyle]}
                      onPress={() => {
                        onPress?.();
                        setAnimationConfig(false);
                        setPopupInfo(undefined);
                      }}>
                      <Text style={[Fonts.b1B, { color }]} numberOfLines={1}>
                        {text}
                      </Text>
                    </Touchable>

                    {index < popupInfo.buttons.length - 1 && <View style={gapStyle} />}
                  </Fragment>
                );
              })}
            </View>
          </View>
        </Animated.View>
      ) : null}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: sp(16),
    backgroundColor: 'rgba(0, 0, 0, 0.2)',
  },

  popupContainer: {
    backgroundColor: Colors.WHITE,
    width: '100%',
    minHeight: sp(152),
    padding: sp(24),
    borderRadius: sp(16),
    justifyContent: 'space-between',
    ...Platform.select({
      ios: {
        shadowOffset: {
          width: 0,
          height: sp(4),
        },
        shadowRadius: sp(8),
        shadowColor: 'rgba(2, 41, 100, 0.08)',
        shadowOpacity: 1,
      },
    }),
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: 'rgba(0, 0, 0, 0.12)',
  },

  title: {
    ...Fonts.h7,
    color: Colors.BLACK,
    marginBottom: sp(6),
    textAlign: 'center',
  },

  message: {
    ...Fonts.b1R,
    color: Colors.COOL_GREY_80,
    textAlign: 'center',
  },

  button: {
    paddingHorizontal: sp(20),
    paddingVertical: sp(16),
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: sp(16),
  },
});

export default forwardRef(Popup);
