import type RouteNames from '@constants/RouteNames';
import type { MainStackScreenProps } from '@navigators/types';
import Footer from '@screens/gallery/Footer';
import Header from '@screens/gallery/Header';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import Gallery from 'react-native-awesome-gallery';

const GalleryScreen = ({ route }: MainStackScreenProps<RouteNames.Gallery>) => {
  const [infoVisible, setInfoVisible] = useState(false);
  const [currentIndex, setCurrentIndex] = useState(route.params?.initialIndex ?? 0);
  const { initialIndex, images } = route.params;

  const handleTap = () => {
    setInfoVisible(prev => !prev);
  };

  return (
    <View style={styles.container}>
      <Gallery
        initialIndex={initialIndex}
        data={route.params?.images ?? []}
        onTap={handleTap}
        onIndexChange={setCurrentIndex}
      />

      {/* Header */}
      <Header show={infoVisible} />

      {/* Footer */}
      <Footer show={infoVisible} currentIndex={currentIndex} totalSize={images.length} />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
});

export default GalleryScreen;
