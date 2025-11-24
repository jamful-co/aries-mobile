import Colors from '@constants/Colors';
import type { VoiceGuideConfig } from '@recoils/voiceGuideConfig';
import { voiceGuideConfigState } from '@recoils/voiceGuideConfig';
import styles from '@screens/voiceGuide/styles';
import { tr } from '@utils/intl';
import { produce } from 'immer';
import { useMemo } from 'react';
import type { SwitchProps } from 'react-native';
import { Platform, Switch, Text, View } from 'react-native';
import { useRecoilState } from 'recoil';

const VoiceGuideScreen = () => {
  const [voiceGuideConfig, setVoiceGuideConfig] = useRecoilState(voiceGuideConfigState);

  const allVoiceGuideEnabled = useMemo(() => {
    return voiceGuideConfig.distanceGuide && voiceGuideConfig.courseDeviationGuide;
  }, [voiceGuideConfig.courseDeviationGuide, voiceGuideConfig.distanceGuide]);

  const handleChangeConfig = () => {
    setVoiceGuideConfig(
      produce(draft => {
        draft.distanceGuide = !allVoiceGuideEnabled;
        draft.courseDeviationGuide = !allVoiceGuideEnabled;
      }),
    );
  };

  const handleValueChange = (key: keyof VoiceGuideConfig) => (value: boolean) => {
    setVoiceGuideConfig(
      produce(draft => {
        draft[key] = value;
      }),
    );
  };

  const switchProps: SwitchProps = {
    ...Platform.select({
      ios: {
        trackColor: {
          false: Colors.COOL_GREY_50,
          true: Colors.PRIMARY_BLUE,
        },
        ios_backgroundColor: Colors.COOL_GREY_50,
      },
      android: {
        thumbColor: Colors.WHITE,
        trackColor: {
          false: Colors.COOL_GREY_50,
          true: Colors.PRIMARY_BLUE,
        },
      },
    }),
  };

  return (
    <View style={styles.container}>
      <View style={styles.itemContainer}>
        <Text style={styles.itemTitle}>{tr('settings.voice.support.guide')}</Text>
        <Switch value={allVoiceGuideEnabled} {...switchProps} onValueChange={handleChangeConfig} />
      </View>

      <View style={styles.separator} />

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>{tr('settings.voice.workout.title')}</Text>
        <Text style={styles.sectionDesc}>{tr('settings.voice.workout.desc')}</Text>

        <View style={styles.sectionItem}>
          <Text style={styles.sectionItemTitle}>{tr('settings.voice.workout.deviation')}</Text>
          <Switch
            value={voiceGuideConfig.courseDeviationGuide}
            {...switchProps}
            onValueChange={handleValueChange('courseDeviationGuide')}
          />
        </View>

        <View style={styles.sectionItem}>
          <Text style={styles.sectionItemTitle}>{tr('settings.voice.workout.distance')}</Text>
          <Switch
            value={voiceGuideConfig.distanceGuide}
            {...switchProps}
            onValueChange={handleValueChange('distanceGuide')}
          />
        </View>
      </View>
    </View>
  );
};

export default VoiceGuideScreen;
