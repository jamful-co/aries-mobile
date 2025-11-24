import styles from '@screens/authentication/landing/styles';
import KakaoButton from './KakaoButton';
import { Image, StyleSheet, Text, View } from 'react-native';
import AppleButton from './AppleButton';
import PeakTextLogo from '@svgs/PeakTextLogo';
import { SafeAreaView } from 'react-native-safe-area-context';
import { BottomSheetModalProvider } from '@gorhom/bottom-sheet';
import Video, { MixWithOthersType, ResizeMode } from 'react-native-video';
import { useState } from 'react';
import { tr } from '@utils/intl';

const LandingScreen = () => {
  const [ready, setReady] = useState(false);

  return (
    <BottomSheetModalProvider>
      <View style={styles.container}>
        <View style={styles.container}>
          <Video
            style={styles.container}
            source={require('../../../../assets/splash_video.mp4')}
            repeat={true}
            resizeMode={ResizeMode.COVER}
            pictureInPicture={false}
            playInBackground={false}
            playWhenInactive={false}
            muted={true}
            volume={0}
            mixWithOthers={MixWithOthersType.MIX}
            onReadyForDisplay={() => setReady(true)}
          />

          {!ready && (
            <Image style={styles.poster} resizeMode={'cover'} source={require('@images/splash_placeholder.png')} />
          )}
        </View>

        <SafeAreaView style={StyleSheet.absoluteFill}>
          <View style={styles.content}>
            <PeakTextLogo />

            <Text style={styles.text}>{tr('landing.desc')}</Text>
          </View>

          <View style={styles.buttons}>
            <KakaoButton />
            <AppleButton />
          </View>
        </SafeAreaView>
      </View>
    </BottomSheetModalProvider>
  );
};

export default LandingScreen;
