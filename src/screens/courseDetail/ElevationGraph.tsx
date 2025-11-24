import type { CourseChart } from '@apis/CourseAPI';
import Tooltip from '@components/Tooltip';
import Touchable from '@components/Touchable';
import Colors from '@constants/Colors';
import Fonts from '@constants/Fonts';
import RouteNames from '@constants/RouteNames';
import { decode } from '@mapbox/polyline';
import type { MainStackScreenProps } from '@navigators/types';
import { useNavigation } from '@react-navigation/native';
import Close from '@svgs/Close';
import Question from '@svgs/Question';
import { getDistance, sp } from '@utils/index';
import { tr } from '@utils/intl';
import dayjs from 'dayjs';
import { last, maxBy } from 'lodash';
import { useMemo, useState } from 'react';
import { useIntl } from 'react-intl';
import { Platform, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import type { lineDataItem } from 'react-native-gifted-charts';
import { yAxisSides, LineChart } from 'react-native-gifted-charts';
import { LinearGradient, Stop } from 'react-native-svg';

interface Props {
  chart: CourseChart;
}

interface GraphNode extends lineDataItem {
  distanceFromStart: number;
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

const ElevationGraph = ({ chart }: Props) => {
  const navigation = useNavigation<MainStackScreenProps<RouteNames.CourseDetail>['navigation']>();
  const intl = useIntl();
  const dimensions = useWindowDimensions();
  const {
    encodedPaths,
    encodedElevAndSlopes,
    elevationGain,
    estimatedGainDurationInSeconds,
    estimatedLossDurationInSeconds,
  } = chart;

  const containerWidth = dimensions.width - sp(24) * 2;

  const elevationGainText = intl.formatNumber(elevationGain, {
    style: 'unit',
    unit: 'meter',
    maximumFractionDigits: 0,
  });

  const estGainDuration = dayjs.duration(estimatedGainDurationInSeconds, 'seconds');
  const estGainDurationText = estGainDuration.customFormat();

  const estLossDuration = dayjs.duration(estimatedLossDurationInSeconds, 'seconds');
  const estLossDurationText = estLossDuration.customFormat();

  const { maxValue, stepValue, data, noOfSections, ranges } = useMemo<{
    maxValue: number;
    stepValue: number;
    noOfSections: number;
    data: GraphNode[];
    ranges: { color: string; offset: number }[];
  }>(() => {
    const decodedPaths = decode(encodedPaths).map(([lng, lat]) => ({ lng, lat }));
    const decodedElevAndSlops = decode(encodedElevAndSlopes).map(([alt, slope]) => ({ alt, slope }));
    const routes = decodedPaths.map((path, index) => ({ ...path, ...decodedElevAndSlops[index] }));

    const noOfDataPoint = 100; // 그래프에 표시되는 점의 개수;
    const noOfAxisLabels = 5; // x 축에 표시될 레이블의 개수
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
        areaColor: getAreaColor(route.slope),
      });

      return acc;
    }, [] as GraphNode[]);

    // 1. 전체 route 에서 noOfDataPoint 만큼 균등하게 뽑아내서 그래프 데이터로 변환한다.
    const step = (routes.length - 1) / (noOfDataPoint - 1);
    const filtered =
      routes.length > noOfDataPoint
        ? Array.from({ length: noOfDataPoint }).map((_, index) => nodes[Math.round(step * index)])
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
      item.label = intl.formatNumber(item.distanceFromStart, {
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
  }, [encodedPaths, encodedElevAndSlopes, intl]);

  const handleChartPress = () => {
    navigation.push(RouteNames.CourseMap, { courseId: chart.courseId });
  };

  const [visible, setVisible] = useState(false);

  return (
    <View style={styles.container}>
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
        <Text style={styles.title}>{tr('course.detail.difficulty')}</Text>

        <View style={{ flexDirection: 'row', alignItems: 'center' }}>
          <Text style={styles.segmentColorText}>{tr('label.segment.color')}</Text>
          <Tooltip
            placement="top"
            align="right"
            visible={visible}
            renderItem={() => {
              return (
                <View style={[styles.tooltip, { width: dimensions.width - sp(14) - sp(64) }]}>
                  <Text style={styles.tooltipText}>{tr('tooltip.difficulty')}</Text>

                  <Text style={styles.tooltipSlope}>{tr('label.slope')}</Text>

                  <View style={styles.tooltipSegmentWrapper}>
                    <View style={styles.tooltipSegment}>
                      <View style={{ height: sp(13), backgroundColor: getAreaColor(0) }} />
                      <Text style={styles.tooltipSegmentColorText}>0</Text>
                    </View>
                    <View style={styles.tooltipSegment}>
                      <View style={{ height: sp(13), backgroundColor: getAreaColor(5) }} />
                      <Text style={styles.tooltipSegmentColorText}>5</Text>
                    </View>
                    <View style={styles.tooltipSegment}>
                      <View style={{ height: sp(13), backgroundColor: getAreaColor(10) }} />
                      <Text style={styles.tooltipSegmentColorText}>10</Text>
                    </View>
                    <View style={styles.tooltipSegment}>
                      <View style={{ height: sp(13), backgroundColor: getAreaColor(15) }} />
                      <Text style={styles.tooltipSegmentColorText}>15</Text>
                    </View>
                    <View style={styles.tooltipSegment}>
                      <View style={{ height: sp(13), backgroundColor: getAreaColor(20) }} />
                      <Text style={styles.tooltipSegmentColorText}>20%~</Text>
                    </View>
                  </View>

                  <Touchable style={styles.closeTooltip} onPress={() => setVisible(false)}>
                    <Close size={sp(20)} color={Colors.COOL_GREY_50} />
                  </Touchable>
                </View>
              );
            }}>
            <Touchable onPress={() => setVisible(prev => !prev)}>
              <Question />
            </Touchable>
          </Tooltip>
        </View>
      </View>

      <View style={styles.summary}>
        <View style={styles.item}>
          <Text style={styles.itemKeyText}>{tr('course.detail.elevation.gain')}</Text>
          <Text style={styles.itemValueText}>{elevationGainText}</Text>
        </View>

        <View style={styles.item}>
          <Text style={styles.itemKeyText}>{tr('course.detail.elevation.gain.duration')}</Text>
          <Text style={styles.itemValueText}>{estGainDurationText}</Text>
        </View>

        <View style={styles.item}>
          <Text style={styles.itemKeyText}>{tr('course.detail.elevation.loss.duration')}</Text>
          <Text style={styles.itemValueText}>{estLossDurationText}</Text>
        </View>
      </View>

      <Touchable style={styles.chartContainer} activeOpacity={1} onPress={handleChartPress}>
        <LineChart
          areaChart={true}
          disableScroll={true}
          initialSpacing={0}
          spacing={containerWidth / data.length}
          maxValue={maxValue}
          stepValue={stepValue}
          width={containerWidth}
          noOfSections={noOfSections}
          height={sp(135)}
          data={data}
          hideDataPoints={true}
          thickness={sp(1.5)}
          color={'rgba(41,105,255,0.15)'}
          xAxisColor={'#F2F4F7'}
          yAxisColor={'transparent'}
          yAxisTextStyle={styles.yAxisText}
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
        />
      </Touchable>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginTop: sp(24),
    marginHorizontal: sp(24),
  },

  summary: {
    marginTop: sp(10),
    flexDirection: 'row',
    marginBottom: sp(10),
  },

  title: {
    ...Fonts.h7,
    color: Colors.PRIMARY_DARK_BLUE,
  },

  item: {
    minWidth: sp(72),
    marginRight: sp(12),
  },

  itemKeyText: {
    ...Fonts.b3M,
    color: Colors.COOL_GREY_80,
    marginBottom: sp(2),
  },

  itemValueText: {
    ...Fonts.b1B,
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

  yAxisText: {
    right: sp(58),
    top: -sp(15),
    ...Fonts.b3M,
    color: Colors.COOL_GREY_80,
    textAlign: 'right',
    width: sp(42),
  },

  segmentColorText: {
    ...Fonts.b2M,
    color: Colors.COOL_GREY_80,
    marginRight: sp(5),
  },

  tooltip: {
    height: sp(140),
    backgroundColor: Colors.WHITE,
    paddingTop: sp(16),
    marginRight: sp(14),
    paddingLeft: sp(16),
    paddingRight: sp(16),
    borderRadius: sp(16),
    ...Platform.select({
      ios: {
        shadowOffset: {
          width: 0,
          height: sp(8),
        },
        shadowRadius: sp(16),
        shadowColor: 'rgba(0, 0, 0, 0.1)',
        shadowOpacity: 1,
      },
      android: {
        elevation: 1,
      },
    }),
  },

  tooltipText: {
    ...Fonts.b2M,
    color: Colors.PRIMARY_DARK_BLUE,
  },

  tooltipSlope: {
    ...Fonts.b2B,
    color: Colors.PRIMARY_DARK_BLUE,
    marginTop: sp(20),
    marginBottom: sp(7),
  },

  closeTooltip: {
    position: 'absolute',
    right: sp(8),
    top: sp(8),
  },

  tooltipSegmentWrapper: {
    flexDirection: 'row',
    width: '100%',
  },

  tooltipSegment: {
    flex: 1,
  },

  tooltipSegmentColorText: {
    ...Fonts.b3M,
    textAlign: 'center',
    color: Colors.PRIMARY_DARK_BLUE,
  },
});

export default ElevationGraph;
