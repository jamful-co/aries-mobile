import type RouteNames from '@constants/RouteNames';
import styles from '@screens/carouselGallery/styles';
import { Platform, StatusBar, View } from 'react-native';
import Gallery from 'react-native-awesome-gallery';
import type { MainStackScreenProps } from '@navigators/types';
import { useState } from 'react';
import Header from '@screens/carouselGallery/Header';
import Footer from '@screens/carouselGallery/Footer';

const CarouselGalleryScreen = ({ route }: MainStackScreenProps<RouteNames.CarouselGallery>) => {
  const [infoVisible, setInfoVisible] = useState(true);
  const [currentIndex, setCurrentIndex] = useState(route.params?.initialIndex ?? 0);
  const { initialIndex, photoUrls } = route.params;

  const handleTap = () => {
    setInfoVisible(prev => !prev);
  };

  return (
    <View style={styles.container}>
      {Platform.OS === 'ios' && <StatusBar barStyle="light-content" />}

      {/* Content */}
      <Gallery
        initialIndex={initialIndex}
        keyExtractor={(url, index) => `${url}-${index}`}
        data={photoUrls}
        onIndexChange={setCurrentIndex}
        onTap={handleTap}
        doubleTapEnabled={false}
        disableVerticalSwipe={true}
      />

      {/* Header */}
      <Header show={infoVisible} />

      {/* Footer */}
      <Footer show={infoVisible} currentIndex={currentIndex} totalSize={photoUrls.length} />
    </View>
  );
};

export default CarouselGalleryScreen;
