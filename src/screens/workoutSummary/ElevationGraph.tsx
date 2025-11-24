import Colors from '@constants/Colors';
import Fonts from '@constants/Fonts';
import type { WorkoutContent } from '@services/WorkoutService';
import { getDistance, sp } from '@utils/index';
import { tr } from '@utils/intl';
import { last, maxBy } from 'lodash';
import { useMemo, useState } from 'react';
import { useIntl } from 'react-intl';
import type { LayoutChangeEvent } from 'react-native';
import { StyleSheet, Text, View } from 'react-native';
import type { lineDataItem } from 'react-native-gifted-charts';
import { LineChart } from 'react-native-gifted-charts';

interface Props {
  workout: WorkoutContent;
}

interface GraphNode extends lineDataItem {
  distanceFromStart: number;
}

const ElevationGraph = ({ workout }: Props) => {
  const intl = useIntl();
  const [containerWidth, setContainerWidth] = useState<number | undefined>();
  const { routes } = workout;

  const yAxisLabelWidth = sp(42);

  const { maxValue, data, stepValue, noOfSections } = useMemo<{
    maxValue: number;
    stepValue: number;
    noOfSections: number;
    data: GraphNode[];
  }>(() => {
    const chunkSize = 100; // 그래프에 표시되는 점의 개수
    const noOfAxisLabels = 4; // x 축에 표시될 레이블의 개수
    const sections = 3; //y 축에 표시될 구간의 개수

    // @see https://stackoverflow.com/questions/2451298/evenly-select-n-elems-from-array

    // 0. GraphNode 로 변환한다.
    const nodes = routes.reduce((acc, route, index) => {
      acc.push({
        value: route.alt,
        distanceFromStart:
          (last(acc)?.distanceFromStart ?? 0) +
          (index === 0
            ? 0
            : getDistance(
                [routes[index - 1], route].map(r => [r.lng, r.lat]),
                { units: 'kilometers' },
              )),
      });

      return acc;
    }, [] as GraphNode[]);

    // 1. 전체 route 에서 chunkSize 만큼 균등하게 뽑아내서 그래프 데이터로 변환한다.
    const step = (routes.length - 1) / (chunkSize - 1);
    const filtered =
      routes.length > chunkSize
        ? Array.from({ length: chunkSize }).map((_, index) => nodes[Math.round(step * index)])
        : nodes;

    // 2. 표시되어야 할 x 축 레이블의 개수만큼 순회하면서 균등한 위치의 데이터에 label 정보를 추가한다.
    Array.from({ length: noOfAxisLabels }).forEach((_, index) => {
      const item = filtered[Math.round(((filtered.length - 1) / (noOfAxisLabels - 1)) * index)];
      item.label = intl.formatNumber(item.distanceFromStart, {
        style: 'unit',
        unit: 'kilometer',
        maximumFractionDigits: 1,
      });
      item.labelTextStyle = {
        ...Fonts.b4R,
        color: Colors.GREY_500,
        minWidth: sp(30),
        textAlign: 'left',
        left: -sp(5 * index),
      };
    });

    const maxElevation = Math.ceil((maxBy(filtered, 'value') as any).value);

    return {
      maxValue: maxElevation,
      stepValue: maxElevation / sections,
      noOfSections: sections,
      data: filtered,
    };
  }, [intl, routes]);

  const handleChartLayout = ({ nativeEvent }: LayoutChangeEvent) => {
    setContainerWidth(nativeEvent.layout.width);
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>{tr('label.elevation')}</Text>

      <View style={styles.summary}>
        <View style={styles.item}>
          <Text style={styles.itemKeyText}>{tr('label.elevation.gain')}</Text>
          <Text style={styles.itemValueText}>{workout.elevationGain.toFixed(0)}m</Text>
        </View>

        <View style={styles.item}>
          <Text style={styles.itemKeyText}>{tr('label.elevation.loss')}</Text>
          <Text style={styles.itemValueText}>{workout.elevationLoss.toFixed(0)}m</Text>
        </View>

        <View style={styles.item}>
          <Text style={styles.itemKeyText}>{tr('label.elevation.max')}</Text>
          <Text style={styles.itemValueText}>{workout.maxElevation.toFixed(0)}m</Text>
        </View>

        <View style={styles.item}>
          <Text style={styles.itemKeyText}>{tr('label.elevation.min')}</Text>
          <Text style={styles.itemValueText}>{workout.minElevation.toFixed(0)}m</Text>
        </View>
      </View>

      <View style={styles.chartContainer} onLayout={handleChartLayout}>
        {typeof containerWidth === 'number' && (
          <LineChart
            maxValue={maxValue}
            stepValue={stepValue}
            noOfSections={noOfSections}
            spacing={(containerWidth - yAxisLabelWidth) / data.length}
            height={sp(180)}
            initialSpacing={0}
            yAxisLabelWidth={yAxisLabelWidth}
            data={data}
            hideDataPoints={true}
            thickness={sp(1.5)}
            showVerticalLines={false}
            color={Colors.PRIMARY_GREEN}
            yAxisColor={'transparent'}
            xAxisColor={'#F2F4F7'}
            yAxisTextStyle={{ ...Fonts.b4R, color: Colors.GREY_500 }}
            yAxisLabelSuffix="m"
            areaChart={true}
            startFillColor="#2DD4BF"
            endFillColor="#2DD4BF"
            startOpacity={0.4}
            endOpacity={0}
            rulesType={'solid'}
            rulesColor={'#F2F4F7'}
          />
        )}
      </View>

      <View style={styles.divider} />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginHorizontal: sp(24),
  },

  summary: {
    marginVertical: sp(16),
    flexDirection: 'row',
    justifyContent: 'space-between',
  },

  title: {
    ...Fonts.h7,
    color: Colors.PRIMARY_DARK_BLUE,
  },

  item: {
    minWidth: sp(72),
  },

  itemKeyText: {
    ...Fonts.b2M,
    color: Colors.COOL_GREY_80,
    marginBottom: sp(2),
  },

  itemValueText: {
    ...Fonts.h7,
    color: Colors.PRIMARY_DARK_BLUE,
    marginBottom: sp(2),
  },

  chartContainer: {
    overflow: 'hidden',
  },

  divider: {
    height: sp(1),
    backgroundColor: Colors.COOL_GREY_20,
    marginVertical: sp(24),
  },
});

export default ElevationGraph;
