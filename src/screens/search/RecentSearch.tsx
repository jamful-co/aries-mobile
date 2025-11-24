import type { SearchItem } from '@apis/SearchAPI';
import Touchable from '@components/Touchable';
import Colors from '@constants/Colors';
import Fonts from '@constants/Fonts';
import RouteNames from '@constants/RouteNames';
import type { CourseStackScreenProps } from '@navigators/types';
import { useNavigation } from '@react-navigation/native';
import { searchHistoryState } from '@screens/search/recoils/searchHistory.recoil';
import Close from '@svgs/Close';
import Course from '@svgs/Course';
import Location from '@svgs/Location';
import { sp } from '@utils/index';
import { tr } from '@utils/intl';
import { StyleSheet, Text, View } from 'react-native';
import { useRecoilState } from 'recoil';

const maxSize = 10;

const RecentSearch = () => {
  const navigation = useNavigation<CourseStackScreenProps<RouteNames.Search>['navigation']>();
  const [searchHistory, setSearchHistory] = useRecoilState(searchHistoryState);

  const handleRemoveItem = (searchItem: SearchItem) => () => {
    setSearchHistory(prev => prev.filter(i => i.id !== searchItem.id));
  };

  const handleItemPress = (searchItem: SearchItem) => () => {
    setSearchHistory(prev => [searchItem].concat(prev.filter(i => i.id !== searchItem.id)).slice(0, maxSize));

    if (searchItem.type === 'area') {
      navigation.push(RouteNames.AreaDetail, { areaId: searchItem.id });
    } else {
      navigation.push(RouteNames.CourseDetail, { courseId: searchItem.id });
    }
  };

  const renderSearchItem = (searchItem: SearchItem, index: number) => {
    return (
      <Touchable
        key={`${searchItem.type}-${index}`}
        style={{
          flexDirection: 'row',
          marginBottom: index < searchHistory.length - 1 ? sp(24) : 0,
        }}
        onPress={handleItemPress(searchItem)}>
        <View style={styles.searchItemIcon}>
          {searchItem.type === 'area' ? (
            <Location outline={true} color={Colors.COOL_GREY_80} />
          ) : (
            <Course color={Colors.COOL_GREY_80} />
          )}
        </View>

        <View style={styles.searchItemTextWrapper}>
          <Text style={styles.searchItemTitle} numberOfLines={2}>
            {searchItem.name}
          </Text>
          <Text style={styles.searchItemSubTitle}>
            {searchItem.type === 'area'
              ? `${tr('label.area')} ・ ${searchItem.address}`
              : `${tr('label.course')} ・ ${searchItem.areaName}`}
          </Text>
        </View>

        <Touchable style={{ top: sp(16) }} onPress={handleRemoveItem(searchItem)}>
          <Close size={sp(18)} color={Colors.COOL_GREY_50} />
        </Touchable>
      </Touchable>
    );
  };

  return (
    <View style={styles.container}>
      <Text style={styles.sectionTitle}>{tr('search.recent.title')}</Text>

      {searchHistory.length > 0 ? (
        searchHistory.map(renderSearchItem)
      ) : (
        <Text style={styles.noSearchItemsText}>{tr('search.recent.no.result')}</Text>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginTop: sp(24),
    marginLeft: sp(24),
    marginRight: sp(20),
  },

  sectionTitle: {
    ...Fonts.b1B,
    color: Colors.PRIMARY_DARK_BLUE,
    marginBottom: sp(16),
  },

  searchItemIcon: {
    width: sp(49),
    height: sp(49),
    borderRadius: sp(8),
    backgroundColor: Colors.COOL_GREY_10,
    alignItems: 'center',
    justifyContent: 'center',
  },

  searchItemTextWrapper: {
    marginLeft: sp(14),
    marginRight: sp(7),
    flex: 1,
    justifyContent: 'center',
  },

  searchItemTitle: {
    ...Fonts.b1B,
    color: Colors.PRIMARY_DARK_BLUE,
    marginBottom: sp(3),
  },

  searchItemSubTitle: {
    ...Fonts.b2M,
    color: Colors.COOL_GREY_80,
  },

  noSearchItemsText: {
    ...Fonts.b1M,
    color: Colors.COOL_GREY_80,
  },
});

export default RecentSearch;
