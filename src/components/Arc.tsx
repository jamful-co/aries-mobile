/**
 * Reference:
 * https://github.com/oblador/react-native-progress/blob/master/Shapes/Arc.js
 */

import Colors from '@constants/Colors';
import React, { PureComponent } from 'react';
import { Path } from 'react-native-svg';

const CIRCLE = Math.PI * 2;

function makeArcPath(
  x: number,
  y: number,
  startAngleArg: number,
  endAngleArg: number,
  radius: number,
  direction: 'clockwise' | 'counter-clockwise',
): string {
  let startAngle = startAngleArg % CIRCLE;
  let endAngle = endAngleArg - startAngle >= CIRCLE ? CIRCLE + (endAngleArg % CIRCLE) : endAngleArg % CIRCLE;
  const angle = startAngle > endAngle ? CIRCLE - startAngle + endAngle : endAngle - startAngle;

  if (angle >= CIRCLE) {
    return `M${x + radius} ${y}
            a${radius} ${radius} 0 0 1 0 ${radius * 2}
            a${radius} ${radius} 0 0 1 0 ${radius * -2}`;
  }

  const directionFactor = direction === 'counter-clockwise' ? -1 : 1;
  endAngle *= directionFactor;
  startAngle *= directionFactor;
  const startSine = Math.sin(startAngle);
  const startCosine = Math.cos(startAngle);
  const endSine = Math.sin(endAngle);
  const endCosine = Math.cos(endAngle);

  const arcFlag = angle > Math.PI ? 1 : 0;
  const reverseFlag = direction === 'counter-clockwise' ? 0 : 1;

  return `M${x + radius * (1 + startSine)} ${y + radius - radius * startCosine}
          A${radius} ${radius} 0 ${arcFlag} ${reverseFlag} ${x + radius * (1 + endSine)} ${
            y + radius - radius * endCosine
          }`;
}

export interface IArcProps {
  startAngle: number; // in radians
  endAngle: number; // in radians
  radius: number;
  offset: {
    top: number;
    left: number;
  };
  stroke: string;
  strokeCap: 'butt' | 'square' | 'round';
  strokeWidth: number;
  direction: 'clockwise' | 'counter-clockwise';
}

export default class Arc extends PureComponent<IArcProps> {
  static defaultProps: Partial<IArcProps> = {
    startAngle: 0,
    endAngle: CIRCLE,
    offset: { top: 0, left: 0 },
    stroke: Colors.WHITE,
    strokeCap: 'butt',
    strokeWidth: 0,
    direction: 'clockwise',
  };

  render() {
    const { startAngle, endAngle, radius, offset, direction, strokeCap, strokeWidth, ...restProps } = this.props;

    const path = makeArcPath(
      (offset.left || 0) + strokeWidth / 2,
      (offset.top || 0) + strokeWidth / 2,
      startAngle,
      endAngle,
      radius - strokeWidth / 2,
      direction,
    );

    return <Path fill={'none'} d={path} strokeLinecap={strokeCap} strokeWidth={strokeWidth} {...restProps} />;
  }
}
