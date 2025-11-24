import W1D from '@assets/svgs/w1d.svg';
import W2D from '@assets/svgs/w2d.svg';
import W3D from '@assets/svgs/w3d.svg';
import W4D from '@assets/svgs/w4d.svg';
import W5D from '@assets/svgs/w5d.svg';
import W6D from '@assets/svgs/w6d.svg';
import W7D from '@assets/svgs/w7d.svg';
import W1N from '@assets/svgs/w1n.svg';
import W2N from '@assets/svgs/w2n.svg';
import W3N from '@assets/svgs/w3n.svg';
import W4N from '@assets/svgs/w4n.svg';
import W5N from '@assets/svgs/w5n.svg';
import W6N from '@assets/svgs/w6n.svg';
import W7N from '@assets/svgs/w7n.svg';
import W16 from '@assets/svgs/w16d.svg';
import W17 from '@assets/svgs/w16d.svg';
import W18 from '@assets/svgs/w17d.svg';
import W19 from '@assets/svgs/w18d.svg';
import W20 from '@assets/svgs/w19d.svg';
import W21 from '@assets/svgs/w20d.svg';
import W22 from '@assets/svgs/w21d.svg';
import W23 from '@assets/svgs/w22d.svg';
import W24 from '@assets/svgs/w23d.svg';
import W25 from '@assets/svgs/w24d.svg';
import W26 from '@assets/svgs/w25d.svg';
import W27 from '@assets/svgs/w26d.svg';

// 밤낮 구분이 있는 아이콘들
const IconDayNight = [
  [W1D, W2D, W3D, W4D, W5D, W6D, W7D],
  [W1N, W2N, W3N, W4N, W5N, W6N, W7N],
];
// 밤낮 구분이 없는 아이콘들
const IconCommon = [W16, W17, W18, W19, W20, W21, W22, W23, W24, W25, W26, W27];

interface Props {
  code: number;
  size: number;
  isDay: boolean;
}

const WeatherIcon = ({ code, size, isDay }: Props) => {
  // 날씨 코드와 일출 일몰 시간을 가지고 아이콘 선택
  const CurIcon: any = code <= 7 ? IconDayNight[isDay ? 0 : 1][code - 1] : IconCommon[code - 16];
  if (!CurIcon) {
    return null;
  }
  return <CurIcon width={size} height={size} />;
};

export default WeatherIcon;
