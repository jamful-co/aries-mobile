import { track } from '@amplitude/analytics-react-native';
import type { CollectionItemInfo } from '@apis/CollectionAPI';
import CollectionAPI from '@apis/CollectionAPI';
import Collection from '@components/Collection';
import Loading from '@components/Loading';
import LoggingEvents from '@constants/LoggingEvents';
import RouteNames from '@constants/RouteNames';
import type { CourseStackScreenProps } from '@navigators/types';
import { useScrollToTop } from '@react-navigation/native';
import styles from '@screens/course/styles';
import Search from '@svgs/Search';
import { useQuery } from '@tanstack/react-query';
import { tr } from '@utils/intl';
import { sample } from 'lodash';
import { useRef } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

const CourseScreen = ({ navigation }: CourseStackScreenProps<RouteNames.Course>) => {
  const insets = useSafeAreaInsets();
  const listRef = useRef<ScrollView>(null);

  useScrollToTop(listRef);

  const { data, isLoading } = useQuery({
    queryKey: ['collection', 'search'],
    queryFn: () => CollectionAPI.getCollection({ type: 'search' }),
  });

  const handleSearchBarPress = () => {
    if (isLoading) {
      return;
    }

    navigation.navigate(RouteNames.Search, {
      areaId: sample((data?.items ?? []).filter(i => i.content.type === 'area'))?.content.data.id,
      courseId: sample((data?.items ?? []).filter(i => i.content.type === 'course'))?.content.data.id,
    });
  };

  const handleCardPress = ({ content }: CollectionItemInfo) => {
    track(LoggingEvents.PressedPopularActivity, {
      [`${content.type} id`]: content.data.id,
      [`${content.type} title`]: content.data.name,
    });

    if (content.type === 'area') {
      navigation.push(RouteNames.AreaDetail, { areaId: content.data.id });
    } else {
      navigation.push(RouteNames.CourseDetail, { courseId: content.data.id });
    }
  };

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <Pressable style={styles.searchBarContainer} onPress={handleSearchBarPress}>
        <Search style={styles.searchBarIcon} />
        <Text style={styles.searchBarText}>{tr('search.placeholder')}</Text>
      </Pressable>

      {isLoading ? (
        <View style={styles.loading}>
          <Loading />
        </View>
      ) : (
        <ScrollView ref={listRef} style={styles.container} contentContainerStyle={styles.contentContainer}>
          <Collection title={data?.name ?? ''} items={data?.items ?? []} onCardPress={handleCardPress} />
        </ScrollView>
      )}
    </View>
  );
};

export default CourseScreen;
