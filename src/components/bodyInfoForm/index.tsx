import Touchable from '@components/Touchable';
import type { ForwardRefRenderFunction } from 'react';
import React, { forwardRef, useEffect, useImperativeHandle, useRef, useState } from 'react';
import type { ImageSourcePropType } from 'react-native';
import { Image, Text, View } from 'react-native';
import type { BodyInfoTextInputMethods } from './BodyInfoTextInput';
import BodyInfoTextInput from './BodyInfoTextInput';
import styles from './styles';
import { tr } from '@utils/intl';

interface Props {
  isLoading: boolean;
  gender?: UserGenerType | null;
  age?: number | null;
  weight?: number | null;
  onChange?: () => void;
  onValid: (isValid: boolean) => void;
  onShouldInputAll?: (flag: boolean) => void;
}

export type BodyInfo = {
  gender: UserGenerType;
  age: number;
  weight: number;
};

export interface BodyInfoFormMethods {
  getBodyInfo: () => BodyInfo;
}

const Genders: { type: UserGenerType; label: string; source: ImageSourcePropType }[] = [
  { type: 'f', label: tr('label.gender.woman'), source: require('@images/woman.png') },
  { type: 'm', label: tr('label.gender.man'), source: require('@images/man.png') },
  { type: 'u', label: tr('label.gender.other'), source: require('@images/other.png') },
];

const BodyInfoForm: ForwardRefRenderFunction<BodyInfoFormMethods, Props> = (
  { isLoading, gender: passedGender, age: passedAge, weight: passedWeight, onChange, onValid, onShouldInputAll },
  ref,
): JSX.Element => {
  const ageTextInput = useRef<BodyInfoTextInputMethods>(null);

  const [selectedGender, setSelectedGender] = useState<Props['gender']>(passedGender || 'u');
  const [age, setAge] = useState<string>(passedAge?.toString() || '');
  const [weight, setWeight] = useState<string>(passedWeight?.toString() || '');
  const [ageValidationError, setAgeValidationError] = useState<string>('');
  const [weightValidationError, setWeightValidationError] = useState<string>('');

  useImperativeHandle(
    ref,
    () => {
      return {
        getBodyInfo: () => {
          return {
            gender: selectedGender!,
            age: Number(age),
            weight: Math.floor(parseFloat(weight) * 100) / 100,
          };
        },
      };
    },
    [age, selectedGender, weight],
  );

  useEffect(() => {
    onChange?.();
  }, [selectedGender, age, weight, onChange]);

  useEffect(() => {
    onValid(!ageValidationError && !weightValidationError && !!age && !!weight);
  }, [age, ageValidationError, onValid, weight, weightValidationError]);

  useEffect(() => {
    onShouldInputAll?.(!age || !weight);
  }, [age, onShouldInputAll, weight]);

  const handleGenderPress = (userGender: UserGenerType) => () => {
    setSelectedGender(userGender);
    ageTextInput.current?.focus();
  };

  return (
    <>
      {/* 성별 선택 */}
      <View style={styles.genderContainer}>
        {Genders.map(gender => (
          <Touchable
            key={gender.type}
            disabled={isLoading}
            style={styles.genderButton}
            activeOpacity={1}
            onPress={handleGenderPress(gender.type)}>
            <View style={[styles.gender, selectedGender === gender.type && styles.selectedGender]}>
              <Image style={styles.image} source={gender.source} />
            </View>
            <Text style={[styles.genderLabel, selectedGender === gender.type && styles.selectedGenderLabel]}>
              {gender.label}
            </Text>
          </Touchable>
        ))}
      </View>

      {/* 나이 입력 */}
      <BodyInfoTextInput
        ref={ageTextInput}
        disabled={isLoading}
        type="age"
        text={age}
        onChangeText={setAge}
        onValidationError={setAgeValidationError}
      />

      <View style={styles.gap} />

      {/* 몸무게 입력 */}
      <BodyInfoTextInput
        type="weight"
        disabled={isLoading}
        text={weight}
        onChangeText={setWeight}
        onValidationError={setWeightValidationError}
      />
      <Text style={styles.validationText}>{ageValidationError || weightValidationError}</Text>
    </>
  );
};

export default forwardRef(BodyInfoForm);
