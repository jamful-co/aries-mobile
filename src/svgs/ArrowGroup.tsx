import Svg, { Defs, LinearGradient, Path, Stop } from 'react-native-svg';

const ArrowGroup = () => {
  return (
    <Svg width="28" height="23" viewBox="0 0 28 23" fill="none">
      <Path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M0.470221 0.679418C1.18171 -0.127073 2.44341 -0.230303 3.28831 0.448847L14.5928 9.53567L24.6293 0.518932C25.4336 -0.203688 26.6994 -0.167076 27.4564 0.600708C28.2134 1.36849 28.1751 2.5767 27.3707 3.29932L16.0374 13.4811C15.2982 14.1452 14.1549 14.1754 13.3784 13.5512L0.711772 3.36941C-0.133124 2.69026 -0.24127 1.48591 0.470221 0.679418Z"
        fill="url(#paint0_linear_10261_31838)"
      />
      <Path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M0.470221 9.67942C1.18171 8.87293 2.44341 8.7697 3.28831 9.44885L14.5928 18.5357L24.6293 9.51893C25.4336 8.79631 26.6994 8.83292 27.4564 9.60071C28.2134 10.3685 28.1751 11.5767 27.3707 12.2993L16.0374 22.4811C15.2982 23.1452 14.1549 23.1754 13.3784 22.5512L0.711772 12.3694C-0.133124 11.6903 -0.24127 10.4859 0.470221 9.67942Z"
        fill="url(#paint1_linear_10261_31838)"
      />
      <Defs>
        <LinearGradient
          id="paint0_linear_10261_31838"
          x1="14"
          y1="1.90912"
          x2="14"
          y2="12.0909"
          gradientUnits="userSpaceOnUse">
          <Stop stopColor="#2969FF" />
          <Stop offset="1" stopColor="#2DD4BF" />
        </LinearGradient>
        <LinearGradient
          id="paint1_linear_10261_31838"
          x1="14"
          y1="10.9091"
          x2="14"
          y2="21.0909"
          gradientUnits="userSpaceOnUse">
          <Stop stopColor="#2969FF" />
          <Stop offset="1" stopColor="#2DD4BF" />
        </LinearGradient>
      </Defs>
    </Svg>
  );
};

export default ArrowGroup;
