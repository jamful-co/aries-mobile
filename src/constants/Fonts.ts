import { sp } from '@utils/index';
import type { TextStyle } from 'react-native';

const Fonts: { [key: string]: TextStyle } = {
  h1: {
    fontFamily: 'Pretendard',
    fontSize: sp(44),
    fontWeight: '700',
    lineHeight: sp(57.2),
  },
  h2: {
    fontFamily: 'Pretendard',
    fontSize: sp(40),
    fontWeight: '700',
    lineHeight: sp(52),
  },
  h3: {
    fontFamily: 'Pretendard',
    fontWeight: '700',
    fontSize: sp(34),
    lineHeight: sp(44.2),
  },
  h4: {
    fontFamily: 'Pretendard',
    fontWeight: '700',
    fontSize: sp(30),
    lineHeight: sp(39),
  },
  h5: {
    fontFamily: 'Pretendard',
    fontWeight: '700',
    fontSize: sp(24),
    lineHeight: sp(31.2),
  },
  h6: {
    fontFamily: 'Pretendard',
    fontWeight: '700',
    fontSize: sp(21),
    lineHeight: sp(27.3),
  },
  h7: {
    fontFamily: 'Pretendard',
    fontWeight: '700',
    fontSize: sp(18),
    lineHeight: sp(25.2),
  },
  // Body Large
  b1B: {
    fontFamily: 'Pretendard',
    fontWeight: '700',
    fontSize: sp(15),
    lineHeight: sp(21),
  },
  b1M: {
    fontFamily: 'Pretendard',
    fontWeight: '500',
    fontSize: sp(15),
    lineHeight: sp(21),
  },
  b1R: {
    fontFamily: 'Pretendard',
    fontWeight: '400',
    fontSize: sp(15),
    lineHeight: sp(21),
  },
  // Body Medium
  b2B: {
    fontFamily: 'Pretendard',
    fontWeight: '700',
    fontSize: sp(13),
    lineHeight: sp(18.2),
  },
  b2M: {
    fontFamily: 'Pretendard',
    fontWeight: '500',
    fontSize: sp(13),
    lineHeight: sp(18.2),
  },
  b2R: {
    fontFamily: 'Pretendard',
    fontWeight: '400',
    fontSize: sp(13),
    lineHeight: sp(18.2),
  },
  // Body Small
  b3B: {
    fontFamily: 'Pretendard',
    fontWeight: '700',
    fontSize: sp(12),
    lineHeight: sp(16.8),
  },
  b3M: {
    fontFamily: 'Pretendard',
    fontWeight: '500',
    fontSize: sp(12),
    lineHeight: sp(16.8),
  },
  b3R: {
    fontFamily: 'Pretendard',
    fontWeight: '400',
    fontSize: sp(12),
    lineHeight: sp(16.8),
  },
  // Body X-Small
  b4B: {
    fontFamily: 'Pretendard',
    fontWeight: '700',
    fontSize: sp(10),
    lineHeight: sp(14),
  },
  b4M: {
    fontFamily: 'Pretendard',
    fontWeight: '500',
    fontSize: sp(10),
    lineHeight: sp(14),
  },
  b4R: {
    fontFamily: 'Pretendard',
    fontWeight: '400',
    fontSize: sp(10),
    lineHeight: sp(14),
  },
};

export default Fonts;
