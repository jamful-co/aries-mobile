import polyline from '@mapbox/polyline';
import type { WorkoutRoute } from '@services/WorkoutService';
import Config from 'react-native-config';
import simplify from 'simplify-js';
import ReactNativeBlobUtil from 'react-native-blob-util';
import { first, last } from 'lodash';
import queryString from 'query-string';

type GetMapboxSnaphotParams = {
  routes: WorkoutRoute[];
  size?: {
    width: number;
    height: number;
  };
  padding?: {
    top: number;
    right: number;
    bottom: number;
    left: number;
  };
};

/**
 * Mapbox api 를 사용하여 원하는 snapshot image(base64 string) 를 가져온다
 */
const getMapboxSnapshot = async ({
  routes,
  size = {
    width: 800,
    height: 880,
  },
  padding = {
    top: 200,
    right: 100,
    bottom: 200,
    left: 100,
  },
}: GetMapboxSnaphotParams): Promise<string> => {
  try {
    const simplified = simplify(
      routes.map(r => ({ x: r.lng, y: r.lat })),
      0.0001,
    );
    const styleURL = Config.MAPBOX_STYLE_URL;
    const strokeWith = 5;
    const strokeColor = '2969FF';
    const encodedPolyline = encodeURIComponent(polyline.encode(simplified.map(s => [s.y, s.x])));
    const overlayOptions: string[] = [`path-${strokeWith}+${strokeColor}(${encodedPolyline})`];
    const startMarker = first(simplified);
    if (startMarker) {
      overlayOptions.push(
        `url-${encodeURIComponent(Config.CDN_HOST + '/public/start_point.png')}(${startMarker.x},${startMarker.y})`,
      );
    }
    const endMarker = last(simplified);
    if (endMarker) {
      overlayOptions.push(
        `url-${encodeURIComponent(Config.CDN_HOST + '/public/end_point.png')}(${endMarker.x},${endMarker.y})`,
      );
    }
    const imageSize = `${size.width}x${size.height}`;
    const url = queryString.stringifyUrl({
      url: `https://api.mapbox.com/styles/v1/${styleURL}/static/${overlayOptions.join(',')}/auto/${imageSize}`,
      query: {
        padding: `${padding.top},${padding.right},${padding.bottom},${padding.left}`,
        logo: false,
        access_token: Config.MAPBOX_ACCESS_TOKEN,
      },
    });

    const response = await fetch(url);

    // Assuming the URL indeed points to an image, retrieve it as a Blob
    const blob = await response.blob();

    return new Promise<string>((resolve, reject) => {
      const reader = new FileReader();
      reader.onloadend = function () {
        if (typeof reader.result === 'string') {
          resolve(reader.result);
        } else {
          reject('Invalid result for file reading');
        }
      };
      reader.readAsDataURL(blob);
    });
  } catch (error) {
    throw error;
  }
};

/**
 * 로컬에 있는 이미지를 S3 에 업로드 한다.
 *
 * @param uploadUrl 이미지를 저장할 위치
 * @param localImageUrl 디바이스에 이미지가 저장된 위치
 * @returns
 */
const uploadImageToS3 = (uploadUrl: string, localImageUrl: string) => {
  return ReactNativeBlobUtil.fetch(
    'PUT',
    uploadUrl,
    {
      'Content-Type': 'image/jpeg',
    },
    ReactNativeBlobUtil.wrap(localImageUrl),
  );
};

export default { getMapboxSnapshot, uploadImageToS3 };
