import Colors from '@constants/Colors';
import Fonts from '@constants/Fonts';
import { sp } from '@utils/index';
import { StyleSheet, Text, View } from 'react-native';
import CourseCard from '@components/CourseCard';
import AreaCard from '@components/AreaCard';
import { isEmpty } from 'lodash';
import type { CollectionItemInfo } from '@apis/CollectionAPI';

interface Props {
  parentId?: number; // 콜렉션이 속한 id
  title: string;
  items: CollectionItemInfo[];
  onCardPress: (info: CollectionItemInfo) => void;
  onBookmarkPress?: (bookmarked: boolean) => void;
}

const Collection = ({ parentId, title, items, onCardPress, onBookmarkPress }: Props) => {
  if (isEmpty(items)) {
    return null;
  }

  return (
    <View style={styles.container}>
      <Text style={styles.sectionTitle}>{title}</Text>

      {items.map((item, index) => {
        const { title: alias, content } = item;
        return (
          <View key={`item-${content.type}-${index}`} style={{ marginBottom: index < items.length - 1 ? sp(10) : 0 }}>
            {content.type === 'area' ? (
              <AreaCard
                data={content.data}
                onPress={() => onCardPress(item)}
                onBookmarkPress={(_, bookmarked) => onBookmarkPress?.(bookmarked)}
              />
            ) : (
              <CourseCard
                alias={alias}
                data={content.data}
                parentId={parentId}
                onPress={() => onCardPress(item)}
                onBookmarkPress={(_, bookmarked) => onBookmarkPress?.(bookmarked)}
              />
            )}
          </View>
        );
      })}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginHorizontal: sp(24),
    marginTop: sp(24),
  },

  sectionTitle: {
    ...Fonts.b1B,
    color: Colors.PRIMARY_DARK_BLUE,
    marginBottom: sp(16),
  },
});

export default Collection;
