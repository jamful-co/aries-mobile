import ScreenHeader from '@components/ScreenHeader';
import type RouteNames from '@constants/RouteNames';
import type { MainStackScreenProps } from '@navigators/types';
import styles from '@screens/areaMap/styles';
import { useQuery } from '@tanstack/react-query';
import React from 'react';
import { View } from 'react-native';
import { queries } from '@queries/index';
import useAreaInfo from '@screens/areaDetail/hooks/useAreaInfo';
import Loading from '@components/Loading';
import Content from '@screens/areaMap/Content';

const AreaMapScreen = ({
  route: {
    params: { areaId },
  },
}: MainStackScreenProps<RouteNames.AreaMap>) => {
  const { areaInfo, recommendCollectionInfo, isPending } = useAreaInfo(areaId);

  const { data: allCollectionInfo, isLoading } = useQuery(queries.areas.detail(areaId)._ctx.allCollection);

  const isContentLoading = isPending || isLoading;

  const renderContent = () => {
    if (isContentLoading) {
      return (
        <View style={styles.loading}>
          <Loading />
        </View>
      );
    }

    if (!areaInfo || !recommendCollectionInfo || !allCollectionInfo) {
      // TODO: 에러 처리 필요...
      return null;
    }

    return (
      <Content
        areaInfo={areaInfo}
        recommendCollectionInfo={recommendCollectionInfo}
        allCollectionInfo={allCollectionInfo}
      />
    );
  };

  return (
    <View style={styles.container}>
      {renderContent()}

      {/* Header */}
      <ScreenHeader />
    </View>
  );
};

export default AreaMapScreen;
