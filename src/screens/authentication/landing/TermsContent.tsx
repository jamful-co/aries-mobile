import Button from '@components/Button';
import Touchable from '@components/Touchable';
import Colors from '@constants/Colors';
import Fonts from '@constants/Fonts';
import { showAgreementWebView } from '@routes/Account';
import CircleCheckBox from '@svgs/CircleCheckBox';
import { ChevronRight } from '@svgs/index';
import { sp } from '@utils/index';
import React, { useState } from 'react';
import { StyleSheet, View, Text } from 'react-native';
import { produce } from 'immer';
import Config from 'react-native-config';
import { tr } from '@utils/intl';

interface Props {
  onPress: (info: AgreementCheckBox[]) => void;
}

export interface AgreementCheckBox {
  type: 'required' | 'optional';
  title: string;
  subDirectory: string;
  checked: boolean;
}

const TermsContent = ({ onPress }: Props): JSX.Element => {
  const [checkBoxes, setCheckBoxes] = useState<AgreementCheckBox[]>([
    {
      type: 'required',
      title: tr('landing.terms.tos'),
      subDirectory: 'tos',
      checked: false,
    },
    {
      type: 'required',
      title: tr('landing.terms.privacy'),
      subDirectory: 'privacy',
      checked: false,
    },
    {
      type: 'required',
      title: tr('landing.terms.location'),
      subDirectory: 'location',
      checked: false,
    },
    {
      type: 'required',
      title: tr('landing.terms.age'),
      subDirectory: 'privacy',
      checked: false,
    },
    {
      type: 'optional',
      title: tr('landing.terms.marketing'),
      subDirectory: 'marketing',
      checked: false,
    },
  ]);

  const checkedAllRequired = checkBoxes.filter(v => v.type === 'required').every(v => v.checked);
  const checkBoxAll = checkBoxes.every(v => v.checked);

  const handleCheckBoxAllPress = (): void => {
    setCheckBoxes(prev =>
      prev.map(val => ({
        ...val,
        checked: !checkBoxAll,
      })),
    );
  };

  const handleCheckBoxPress = (idx: number, flag?: boolean) => (): void => {
    setCheckBoxes(
      produce(checkBoxes, draft => {
        draft[idx].checked = flag || !draft[idx].checked;
      }),
    );
  };

  const handleCheckBoxTextPress = (idx: number) => (): void => {
    showAgreementWebView({ url: `${Config.WEB_HOST}/policy/${checkBoxes[idx].subDirectory}` });

    handleCheckBoxPress(idx, true)();
  };

  const handleAgreePress = (): void => {
    onPress(checkBoxes);
  };

  return (
    <View style={styles.conatiner}>
      <Text style={styles.title}>{tr('landing.terms.title')}</Text>
      <Text style={styles.subtitle}>{tr('landing.terms.desc')}</Text>

      <View style={styles.row}>
        <Touchable style={styles.checkBoxButton} onPress={handleCheckBoxAllPress}>
          <CircleCheckBox checked={checkBoxAll} />
          <Text style={[styles.agreeText, styles.agreeAllText]}>{tr('landing.terms.all.agree')}</Text>
        </Touchable>
      </View>

      <View style={styles.dividerLine} />

      {checkBoxes.map((val, idx) => (
        <View key={idx} style={styles.row}>
          <Touchable style={styles.checkBoxButton} onPress={handleCheckBoxPress(idx)}>
            <CircleCheckBox checked={val.checked} />
          </Touchable>
          <View style={styles.agreeTextButton}>
            <Text style={styles.agreeText}>{val.title}</Text>
            <Touchable hitSlop={5} onPress={handleCheckBoxTextPress(idx)}>
              <ChevronRight size={16} color={Colors.COOL_GREY_50} />
            </Touchable>
          </View>
        </View>
      ))}

      <Text style={styles.guideText}>{!checkedAllRequired && tr('landing.terms.agree.required')}</Text>

      {/* 버튼 */}
      <Button style={styles.button} disabled={!checkedAllRequired} onPress={handleAgreePress}>
        {tr('button.signup.consent')}
      </Button>
    </View>
  );
};

const styles = StyleSheet.create({
  conatiner: {
    flex: 1,
    marginTop: sp(24),
    marginHorizontal: sp(23),
  },

  title: {
    ...Fonts.h5,
    color: Colors.PRIMARY_DARK_BLUE,
  },

  subtitle: {
    marginTop: sp(8),
    ...Fonts.b1M,
    color: Colors.COOL_GREY_80,
  },

  dividerLine: {
    marginTop: sp(20),
    borderTopWidth: sp(1),
    borderColor: Colors.COOL_GREY_20,
  },

  row: {
    marginTop: sp(18),
    flexDirection: 'row',
  },

  checkBoxButton: {
    flexDirection: 'row',
    paddingRight: sp(14),
  },

  agreeTextButton: {
    flex: 1,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },

  agreeText: {
    ...Fonts.b1M,
    color: Colors.PRIMARY_DARK_BLUE,
    fontSize: sp(15),
  },

  agreeAllText: {
    paddingLeft: sp(14),
  },

  guideText: {
    alignSelf: 'center',
    marginTop: sp(17),
    ...Fonts.b1M,
    color: Colors.PRIMARY_BLUE,
    fontSize: sp(13),
    height: sp(18),
  },

  button: {
    marginTop: sp(9),
  },
});

export default TermsContent;
