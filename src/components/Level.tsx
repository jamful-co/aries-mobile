import Tooltip from '@components/Tooltip';
import Touchable from '@components/Touchable';
import Colors from '@constants/Colors';
import Fonts from '@constants/Fonts';
import Close from '@svgs/Close';
import Question from '@svgs/Question';
import { sp } from '@utils/index';
import { tr } from '@utils/intl';
import { useMemo, useState } from 'react';
import { Platform, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import ParsedText from 'react-native-parsed-text';

interface Props {
  lv: number;
  showLabel?: boolean;
  showTooltip?: boolean;
}

const Level = ({ lv, showLabel = false, showTooltip = false }: Props) => {
  const dimensions = useWindowDimensions();
  const [visible, setVisible] = useState(false);

  const { label, color } = useMemo(() => {
    if (lv <= 1) {
      return {
        label: tr('label.level.very.easy'),
        color: Colors.PRIMARY_GREEN,
      };
    } else if (lv <= 2) {
      return {
        label: tr('label.level.easy'),
        color: Colors.PRIMARY_GREEN,
      };
    } else if (lv <= 3) {
      return {
        label: tr('label.level.normal'),
        color: Colors.PRIMARY_BLUE,
      };
    } else if (lv <= 4) {
      return {
        label: tr('label.level.hard'),
        color: Colors.PRIMARY_DARK_BLUE,
      };
    }

    return {
      label: tr('label.level.very.hard'),
      color: Colors.PRIMARY_DARK_BLUE,
    };
  }, [lv]);

  return (
    <View style={styles.container}>
      {showLabel && <Text style={styles.levelText}>{label}</Text>}

      <View style={styles.indicator}>
        {Array.from({ length: 5 }, (_, i) => i + 1).map(v => {
          return (
            <View
              key={`level-${v}`}
              style={[
                styles.item,
                {
                  backgroundColor: v <= lv ? color : Colors.COOL_GREY_20,
                },
              ]}
            />
          );
        })}
      </View>

      {showTooltip && (
        <Tooltip
          visible={visible}
          placement={'top'}
          align={'left'}
          renderItem={() => {
            return (
              <View style={[styles.tooltip, { width: dimensions.width - sp(24) - sp(54) }]}>
                <ParsedText
                  style={styles.tooltipText}
                  parse={[
                    {
                      pattern: new RegExp(tr('tooltip.level.focus'), 'i'),
                      style: styles.tooltipTextBold,
                    },
                  ]}>
                  {tr('tooltip.level')}
                </ParsedText>

                <Touchable style={styles.closeTooltip} onPress={() => setVisible(false)}>
                  <Close size={sp(20)} color={Colors.COOL_GREY_50} />
                </Touchable>
              </View>
            );
          }}>
          <Touchable onPress={() => setVisible(prev => !prev)}>
            <Question />
          </Touchable>
        </Tooltip>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
  },

  indicator: {
    flexDirection: 'row',
    marginRight: sp(7),
  },

  levelText: {
    ...Fonts.b2R,
    color: Colors.COOL_GREY_80,
    marginRight: sp(7),
  },

  item: {
    width: sp(14),
    height: sp(4),
    borderRadius: sp(1),
    marginRight: sp(3),
  },

  tooltip: {
    height: sp(86),
    backgroundColor: Colors.WHITE,
    justifyContent: 'center',
    marginLeft: sp(24),
    paddingLeft: sp(16),
    paddingRight: sp(46),
    borderRadius: sp(16),
    ...Platform.select({
      ios: {
        shadowOffset: {
          width: 0,
          height: sp(8),
        },
        shadowRadius: sp(16),
        shadowColor: 'rgba(0, 0, 0, 0.1)',
        shadowOpacity: 1,
      },
      default: {
        elevation: 1,
      },
    }),
  },

  tooltipText: {
    ...Fonts.b2M,
    color: Colors.PRIMARY_DARK_BLUE,
  },

  tooltipTextBold: {
    ...Fonts.b2B,
    color: Colors.PRIMARY_BLUE,
  },

  closeTooltip: {
    position: 'absolute',
    right: sp(8),
    top: sp(8),
  },
});

export default Level;
