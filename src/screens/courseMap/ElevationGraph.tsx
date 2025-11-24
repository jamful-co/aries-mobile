import type { CourseChart, CourseInfo } from '@apis/CourseAPI';
import Colors from '@constants/Colors';
import Fonts from '@constants/Fonts';
import Altitude from '@svgs/Altitude';
import Elevation from '@svgs/Elevation';
import { getDistance, getEstimateTimeInSeconds, sp } from '@utils/index';
import dayjs from 'dayjs';
import { last, max, maxBy, min } from 'lodash';
import { useMemo, useState } from 'react';
import { useIntl } from 'react-intl';
import { Platform, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import type { lineDataItem } from 'react-native-gifted-charts';
import { LineChart, yAxisSides } from 'react-native-gifted-charts';
import { LinearGradient, Stop } from 'react-native-svg';

interface Props {
  courseInfo: CourseInfo;
  chartInfo: CourseChart;
  routes: {
    lng: number;
    lat: number;
    alt: number;
    slope: number;
  }[];
  onPointerIndexUpdated: (index: number) => void;
  pointerIndex: number;
}

interface GraphNode extends lineDataItem {
  distanceFromStart: number; // 시작 지점에서 현재 지점까지의 누적거리 (meter)
  minElevation: number; // 시작 지점에서 현재 지점까지의 최저 고도 (meter)
  maxElevation: number; // 시작 지점에서 현재 지점까지의 최고 고도 (meter)
  elevationGain: number; // 시작 지점에서 현재 지점까지의 누적 고도 상승량 (meter)
  estimateTime: number; // 시작 지점에서 현재 지점까지의 예상 소요시간 (second)
  originIndex: number; // 원본 데이터의 index
  areaColor: string; // 영역의 색상
}

const getAreaColor = (slope: number) => {
  if (slope < 5) {
    return '#D6D6D6';
  } else if (slope < 10) {
    return '#FFE354';
  } else if (slope < 15) {
    return '#FBBA3B';
  } else if (slope < 20) {
    return '#FF7C32';
  } else {
    return '#E83800';
  }
};

const ElevationGraph = ({ courseInfo, chartInfo, routes, onPointerIndexUpdated }: Props) => {
  const dimensions = useWindowDimensions();
  const intl = useIntl();
  const [currentPointerIndex, setCurrentPointerIndex] = useState<number>(0);

  const containerWidth = dimensions.width - sp(24) * 2 - sp(15) * 2;
  const yAxisLabelWidth = sp(42);

  const { maxValue, stepValue, data, noOfSections, ranges } = useMemo<{
    maxValue: number;
    stepValue: number;
    noOfSections: number;
    data: GraphNode[];
    ranges: { color: string; offset: number }[];
  }>(() => {
    const chunkSize = 100; // 그래프에 표시되는 점의 개수;
    const noOfAxisLabels = 5; // x 축에 표시될 레이블의 개수
    const sections = 3; //y 축에 표시될 구간의 개수

    // @see https://stackoverflow.com/questions/2451298/evenly-select-n-elems-from-array

    // 0. GraphNode 로 변환한다.
    const nodes = routes.reduce((acc, route, index) => {
      const lastRoute = last(acc);

      const distanceFromStart =
        (lastRoute?.distanceFromStart ?? 0) +
        (index === 0
          ? 0
          : getDistance(
              [routes[index - 1], route].map(r => [r.lng, r.lat]),
              { units: 'meters' },
            ));
      const minElevation = min([lastRoute?.minElevation || route.alt, route.alt]) as number;
      const maxElevation = max([lastRoute?.maxElevation || 0, route.alt]) as number;
      const estimateTime = getEstimateTimeInSeconds(distanceFromStart, minElevation, maxElevation);

      const elevationDiff = lastRoute ? route.alt - (lastRoute?.value || 0) : 0;
      const elevationGain = (lastRoute?.elevationGain || 0) + (elevationDiff > 0 ? elevationDiff : 0);

      const next = acc.concat({
        value: route.alt,
        distanceFromStart,
        minElevation,
        maxElevation,
        elevationGain,
        estimateTime,
        areaColor: getAreaColor(route.slope),
        originIndex: index,
      });

      return next;
    }, [] as GraphNode[]);

    // 1. 전체 route 에서 chunkSize 만큼 균등하게 뽑아내서 그래프 데이터로 변환한다.
    const step = (routes.length - 1) / (chunkSize - 1);
    const filtered =
      routes.length > chunkSize
        ? Array.from({ length: chunkSize }).map((_, index) => nodes[Math.round(step * index)])
        : nodes;

    // 2. 각 영역의 색상을 구한다.
    const colorRanges = filtered
      .reduce(
        (acc, o, index) => {
          const totalSize = filtered.length;
          const lastRange = last(acc);
          if (!lastRange) {
            return acc.concat({
              color: o.areaColor,
              range: [0, (index + 1) / totalSize],
            });
          }

          lastRange.range[1] = (index + 1) / totalSize;
          if (lastRange.color !== o.areaColor) {
            acc.push({
              color: o.areaColor,
              range: [(index + 1) / totalSize, (index + 1) / totalSize],
            });
          }

          return acc;
        },
        [] as {
          color: string;
          range: [number, number];
        }[],
      )
      .flatMap(({ color, range: [startOffset, endOffset] }) => [
        { color, offset: startOffset },
        { color, offset: endOffset },
      ]);

    // 3. 표시되어야 할 x 축 레이블의 개수만큼 순회하면서 균등한 위치의 데이터에 label 정보를 추가한다.
    Array.from({ length: noOfAxisLabels }).forEach((_, index) => {
      const item = filtered[Math.round(((filtered.length - 1) / (noOfAxisLabels - 1)) * index)];
      item.label = intl.formatNumber(item.distanceFromStart / 1000, {
        style: 'unit',
        unit: 'kilometer',
        maximumFractionDigits: 1,
      });
      item.labelTextStyle = {
        ...Fonts.b3M,
        color: Colors.COOL_GREY_80,
        minWidth: sp(50),
        textAlign: (function () {
          if (index === 0) {
            return 'left';
          } else if (index === noOfAxisLabels - 1) {
            return 'right';
          } else {
            return 'center';
          }
        })(),
        left: -sp(10 * index),
      };
    });

    const maxElevation = Math.ceil((maxBy(filtered, 'value') as any).value) * 1.1;

    return {
      maxValue: maxElevation,
      stepValue: maxElevation / sections,
      noOfSections: sections,
      data: filtered,
      ranges: colorRanges,
    };
  }, [routes, intl]);

  const renderSummary = () => {
    const isEdgeIndex = currentPointerIndex > 0 && currentPointerIndex < data.length - 1;
    const distance = isEdgeIndex ? data[currentPointerIndex].distanceFromStart : courseInfo.distanceInMeter;
    const distanceText = intl.formatNumber(distance / 1000, {
      style: 'unit',
      unit: 'kilometer',
      unitDisplay: 'short',
      maximumFractionDigits: 2,
    });

    const duration = dayjs.duration(
      isEdgeIndex ? data[currentPointerIndex].estimateTime : courseInfo.durationSeconds,
      'second',
    );
    const durationText = dayjs
      .duration(isEdgeIndex ? data[currentPointerIndex].estimateTime : courseInfo.durationSeconds, 'second')
      .format(`${duration.asHours() >= 1 ? 'HH:' : ''}${duration.asMinutes() >= 1 ? 'mm:' : ''}ss`);

    const elevationGain = isEdgeIndex ? data[currentPointerIndex].value : chartInfo.elevationGain;
    const elevationGainText = intl.formatNumber(elevationGain, {
      style: 'unit',
      unit: 'meter',
      maximumFractionDigits: 0,
    });

    return (
      <View style={styles.summary}>
        <Text style={styles.itemText}>{distanceText}</Text>
        <View style={styles.separator} />
        <Text style={styles.itemText}>{durationText}</Text>
        <View style={styles.separator} />
        {isEdgeIndex ? (
          <Altitude style={{ marginRight: sp(2) }} size={sp(18)} color={Colors.PRIMARY_DARK_BLUE} />
        ) : (
          <Elevation style={{ marginRight: sp(2) }} size={sp(18)} color={Colors.PRIMARY_DARK_BLUE} />
        )}
        <Text style={styles.itemText}>{elevationGainText}</Text>
      </View>
    );
  };

  return (
    <View style={styles.container}>
      <View>
        {renderSummary()}

        <Text style={styles.courseName} numberOfLines={1}>
          {courseInfo.name}
        </Text>
      </View>

      <View style={styles.chartContainer}>
        <LineChart
          areaChart={true}
          disableScroll={true}
          initialSpacing={10}
          endSpacing={10}
          spacing={(containerWidth - 20) / (data.length - 1)}
          maxValue={maxValue}
          stepValue={stepValue}
          noOfSections={noOfSections}
          backgroundColor={'rgba(248, 248, 248, 0.8'}
          height={sp(80)}
          data={data}
          hideDataPoints={true}
          thickness={sp(1.5)}
          color={'rgba(41,105,255,0.15)'}
          xAxisColor={'#F2F4F7'}
          yAxisColor={'transparent'}
          yAxisTextStyle={styles.yAxisText}
          yAxisLabelWidth={yAxisLabelWidth}
          yAxisSide={yAxisSides.RIGHT}
          formatYLabel={label => (label === `${Math.floor(maxValue)}` ? '' : `${label}m`)}
          rulesType={'solid'}
          rulesColor={'#F2F4F7'}
          areaGradientId="arId"
          areaGradientComponent={() => {
            return (
              <LinearGradient id="arId" x1="0" y1="0" x2="1" y2="0">
                {ranges.map(({ color, offset }, index) => (
                  <Stop
                    key={`color-${offset}-${index}`}
                    offset={offset}
                    stopColor={color}
                    stopOpacity={color === '#D6D6D6' ? 0.18 : 0.8}
                  />
                ))}
              </LinearGradient>
            );
          }}
          pointerConfig={{
            initialPointerIndex: 0,
            persistPointer: true,
            showPointerStrip: true,
            pointerStripColor: Colors.PRIMARY_DARK_BLUE,
            pointerStripWidth: 2,
            pointerStripHeight: sp(78),
            pointerLabelWidth: 10,
            pointerLabelHeight: 10,
            pointerColor: Colors.PRIMARY_DARK_BLUE,
            pointerLabelComponent: () => <View style={styles.pointerLabel} />,
            pointerComponent: () => null,
          }}
          getPointerProps={(pointerData: { pointerIndex: number }) => {
            if (pointerData.pointerIndex < 0) {
              return;
            }

            setCurrentPointerIndex(pointerData.pointerIndex);
            onPointerIndexUpdated(data[pointerData.pointerIndex]?.originIndex ?? -1);
          }}
        />
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: Colors.WHITE,
    borderRadius: sp(16),
    padding: sp(16),
    ...Platform.select({
      ios: {
        shadowOffset: {
          width: 0,
          height: sp(4),
        },
        shadowRadius: sp(8),
        shadowColor: 'rgba(0, 0, 0, 0.15)',
        shadowOpacity: 1,
      },
    }),
    justifyContent: 'space-between',
  },

  summary: {
    flexDirection: 'row',
    alignItems: 'center',
  },

  itemText: {
    ...Fonts.b1B,
    color: Colors.PRIMARY_DARK_BLUE,
  },

  separator: {
    width: sp(1),
    height: sp(12),
    backgroundColor: Colors.COOL_GREY_20,
    marginLeft: sp(8),
    marginRight: sp(5),
  },

  courseName: {
    marginTop: sp(4),
    ...Fonts.b2M,
    color: Colors.COOL_GREY_80,
    marginBottom: sp(10),
  },

  chartContainer: {
    overflow: 'hidden',
  },

  divider: {
    height: sp(1),
    backgroundColor: Colors.COOL_GREY_20,
    marginVertical: sp(24),
  },

  yAxisText: {
    right: sp(62),
    top: -sp(10),
    ...Fonts.b3M,
    color: Colors.COOL_GREY_80,
    textAlign: 'right',
    width: sp(42),
  },

  pointerLabel: {
    left: 5,
    height: 10,
    width: 10,
    borderRadius: 10,
    backgroundColor: Colors.WHITE,
    borderWidth: 3,
    borderColor: Colors.PRIMARY_DARK_BLUE,
  },
});

export default ElevationGraph;
