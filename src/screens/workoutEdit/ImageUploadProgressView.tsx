import Loading from '@components/Loading';
import TeleportView from '@components/TeleportView';
import Colors from '@constants/Colors';
import Fonts from '@constants/Fonts';
import { sp } from '@utils/index';
import { tr } from '@utils/intl';
import { StyleSheet, Text, View } from 'react-native';

interface Props {
  no: number; // 현재 번호
  totalSize: number; // 전체 이미지 개수
}

const ImageUploadProgressView = ({ no, totalSize }: Props) => {
  return (
    <TeleportView style={styles.container}>
      <View style={styles.background} />

      <View style={styles.loadingContainer}>
        <Loading size={sp(52)} thickness={sp(4)} gradation={true} />

        <Text style={styles.text}>{totalSize > 0 ? tr('workout.edit.saving') : tr('workout.edit.saving.photo')}</Text>

        {totalSize > 0 && (
          <Text style={styles.count}>
            {no} / {totalSize}
          </Text>
        )}
      </View>
    </TeleportView>
  );
};

const styles = StyleSheet.create({
  container: {
    ...StyleSheet.absoluteFillObject,
    alignItems: 'center',
    justifyContent: 'center',
  },

  background: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: Colors.BLACK,
    opacity: 0.5,
  },

  loadingContainer: {
    padding: sp(24),
    borderRadius: sp(16),
    backgroundColor: Colors.WHITE,
    alignItems: 'center',
    justifyContent: 'center',
  },

  text: {
    ...Fonts.b2B,
    color: Colors.PRIMARY_DARK_BLUE,
    textAlign: 'center',
    width: sp(152),
    marginTop: sp(16),
  },

  count: {
    ...Fonts.b2B,
    color: Colors.PRIMARY_BLUE,
    marginTop: sp(6),
  },
});

export default ImageUploadProgressView;
