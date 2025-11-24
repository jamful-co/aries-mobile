import { InvalidImageURL } from '@constants/index';
import { convertImageUrlFormat } from '@utils/index';
import { isArray } from 'lodash';
import type { ForwardRefRenderFunction } from 'react';
import { forwardRef, useMemo } from 'react';
import type { ImageBackgroundProps, ImageSourcePropType } from 'react-native';
import { ImageBackground } from 'react-native';

export interface ResizableImageProps extends ImageBackgroundProps {
  options?: ImageResizeOptions;
}

interface ResizableImageMethods extends ImageBackground {}

const ResizableImage: ForwardRefRenderFunction<ResizableImageMethods, ResizableImageProps> = (
  { source, options, children, ...restProps },
  ref,
) => {
  const imageSource = useMemo<ImageSourcePropType>(() => {
    if (typeof source === 'number') {
      return source;
    }

    if (isArray(source)) {
      return source.map(s => ({
        ...s,
        uri: convertImageUrlFormat(s?.uri ?? InvalidImageURL, options),
      }));
    }

    return {
      ...source,
      uri: convertImageUrlFormat(source?.uri ?? InvalidImageURL, options),
    };
  }, [options, source]);

  return (
    <ImageBackground ref={ref} {...restProps} source={imageSource}>
      {children}
    </ImageBackground>
  );
};

export default forwardRef(ResizableImage);
