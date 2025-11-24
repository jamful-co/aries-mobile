import Colors from '@constants/Colors';
import Fonts from '@constants/Fonts';
import { sp } from '@utils/index';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  pageContainer: {
    flex: 1,
    backgroundColor: Colors.WHITE,
  },

  container: {
    flex: 1,
  },

  headerContainer: {
    height: sp(56),
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },

  listLoadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },

  listContainer: {
    flex: 1,
  },

  listContentContainer: {
    flexGrow: 1,
  },

  footerContainer: {
    flex: 0,
  },

  header: {
    position: 'absolute',
    top: 0,
    right: 0,
    height: sp(56),
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-end',
  },

  logo: {
    marginLeft: sp(23),
  },

  today: {
    marginLeft: sp(24),
    marginTop: sp(6),
    marginBottom: sp(24),
    ...Fonts.b1M,
    color: Colors.COOL_GREY_80,
  },

  text: {
    textAlign: 'center',
    color: 'white',
    fontWeight: 'bold',
  },

  settingsButton: {
    padding: sp(8),
    marginHorizontal: sp(8),
  },

  separator: {
    height: sp(6),
    backgroundColor: Colors.COOL_GREY_5,
  },

  loading: {
    width: '100%',
    paddingVertical: sp(20),
    alignItems: 'center',
    justifyContent: 'center',
  },

  garminBanner: {
    marginHorizontal: sp(16),
    marginBottom: sp(30),
  },
});

export default styles;
