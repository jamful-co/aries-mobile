import { sp } from '@utils/index';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },

  listContentContainer: {
    paddingVertical: sp(20),
    paddingHorizontal: sp(25),
  },

  headerRight: {
    paddingLeft: sp(14),
  },

  closeButton: {
    width: sp(38),
    height: sp(38),
    backgroundColor: 'rgba(255, 255, 255, 0.10)',
    borderRadius: sp(100),
    alignItems: 'center',
    justifyContent: 'center',
  },

  footerContainer: {
    flex: 0,
  },

  addPhotoButton: {
    marginHorizontal: sp(24),
    marginBottom: sp(11),
  },
});

export default styles;
