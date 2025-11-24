import UserReportAPI from '@apis/UserReportAPI';
import Button from '@components/Button';
import Touchable from '@components/Touchable';
import Colors from '@constants/Colors';
import type RouteNames from '@constants/RouteNames';
import usePopup from '@hooks/usePopup';
import type { MainStackScreenProps } from '@navigators/types';
import styles from '@screens/courseReport/styles';
import Close from '@svgs/Close';
import { useMutation } from '@tanstack/react-query';
import { sp } from '@utils/index';
import { tr } from '@utils/intl';
import { useRef, useState } from 'react';
import { Text, TextInput, View } from 'react-native';

const CourseReportScreen = ({ navigation }: MainStackScreenProps<RouteNames.CourseReport>) => {
  const [keyword, setKeyword] = useState('');
  const [isFocused, setInFocused] = useState(false);
  const inputRef = useRef<TextInput>(null);
  const popup = usePopup();

  const mutation = useMutation({
    mutationKey: ['request-course'],
    mutationFn: () => UserReportAPI.reportCourse(keyword),
    onSuccess: () => {
      popup.open({
        title: tr('popup.report.course.title'),
        message: tr('popup.report.course.message'),
        buttons: [
          {
            text: tr('popup.button.ok'),
            isActive: true,
            onPress: () => navigation.goBack(),
          },
        ],
      });
    },
  });

  const handleChangeText = (text: string) => {
    setKeyword(text);
  };

  const handleClearPress = () => {
    inputRef.current?.clear();
    setKeyword('');
  };

  const handleRequestPress = () => {
    inputRef.current?.blur();
    mutation.mutate();
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>찾지 못한 지역 또는 코스명을 알려주세요.</Text>

      <View style={styles.descriptionContainer}>
        <Text style={[styles.description, { marginBottom: sp(5) }]}>아래 예시처럼 지역 또는 코스명을 알려주세요.</Text>
        <Text style={styles.description}>예시 1: 와룡산 경상남도 사천</Text>
        <Text style={styles.description}>예시 2: 관악산 과천향교 출발 서울대 도착 코스</Text>
      </View>

      <View
        style={[
          styles.searchBarContainer,
          {
            borderColor: isFocused ? Colors.PRIMARY_BLUE : 'rgba(41, 105, 255, 0.11)',
          },
        ]}>
        <TextInput
          ref={inputRef}
          style={[styles.input]}
          placeholderTextColor={Colors.COOL_GREY_50}
          value={keyword}
          onChangeText={handleChangeText}
          onBlur={() => setInFocused(false)}
          onFocus={() => setInFocused(true)}
          returnKeyType="done"
          cursorColor={Colors.PRIMARY_BLUE}
          autoFocus={true}
        />

        {!!keyword && (
          <Touchable onPress={handleClearPress}>
            <Close size={sp(18)} color={Colors.COOL_GREY_50} />
          </Touchable>
        )}
      </View>

      <Button
        style={[
          styles.requestButton,
          {
            backgroundColor: keyword.trim().length > 0 ? Colors.PRIMARY_BLUE : Colors.COOL_GREY_20,
          },
        ]}
        labelStyle={[
          styles.requestButtonLabel,
          {
            color: keyword.trim().length > 0 ? Colors.COOL_GREY_20 : Colors.COOL_GREY_50,
          },
        ]}
        onPress={handleRequestPress}>
        {tr('button.request.register.course')}
      </Button>
    </View>
  );
};

export default CourseReportScreen;
