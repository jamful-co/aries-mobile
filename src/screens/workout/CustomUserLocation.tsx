import React, { useEffect, useMemo } from 'react';
import { Annotation, CircleLayer, Images, SymbolLayer } from '@rnmapbox/maps';
import Colors from '@constants/Colors';
import type { Location } from 'react-native-background-geolocation';
import BackgroundGeolocation from 'react-native-background-geolocation';
import { Platform } from 'react-native';
import { sp } from '@utils/index';
import useAppState from '@hooks/useAppState';
import useCurrentLocation from '@hooks/useCurrentLocation';
import { tr } from '@utils/intl';

type Props = {
  hasActiveWorkout: boolean;
  onUpdate: (location: Location) => void;
  minDisplacement: number;
  rotationAlignment: 'map' | 'viewport';
  heading?: number;
};

const locToCoords = ({ coords }: Location) => [coords.longitude, coords.latitude];

const CustomUserLocation = ({ hasActiveWorkout, heading, rotationAlignment, minDisplacement, onUpdate }: Props) => {
  const appState = useAppState();

  const currentLocation = useCurrentLocation();

  useEffect(() => {
    BackgroundGeolocation.setConfig({ distanceFilter: minDisplacement });
  }, [minDisplacement]);

  useEffect(() => {
    if (!currentLocation) {
      return;
    }

    onUpdate(currentLocation);
  }, [onUpdate, currentLocation]);

  useEffect(() => {
    if (appState !== 'active') {
      return;
    }

    BackgroundGeolocation.getProviderState()
      .then(async providerState => {
        try {
          if (providerState.status === 3 || providerState.status === 4) {
            if ((await BackgroundGeolocation.getState()).enabled) {
              return;
            }

            await BackgroundGeolocation.setConfig({
              isMoving: true,
              notification: {
                title: 'Peak',
                text: tr('notification.workout.placeholder'),
                priority: BackgroundGeolocation.NOTIFICATION_PRIORITY_MIN,
              },
            });
            await BackgroundGeolocation.start();
          }
        } catch {
          // TODO: 에러 핸들링...?
        }
      })
      .catch(() => {
        // TODO: 에러 핸들링...?
      });
  }, [appState]);

  useEffect(() => {
    return () => {
      if (hasActiveWorkout) {
        return;
      }

      BackgroundGeolocation.getState(state => {
        if (!state.enabled) {
          return;
        }
        BackgroundGeolocation.stop();
      });
    };
  }, [hasActiveWorkout]);

  const coordinates = useMemo(() => currentLocation && locToCoords(currentLocation), [currentLocation]);

  if (!coordinates) {
    return null;
  }

  return (
    <Annotation
      id="mapboxUserLocation"
      animated={true}
      coordinates={coordinates}
      style={{
        iconRotate: heading,
      }}>
      <CircleLayer key="mapboxUserLocationWhiteCircle" id="mapboxUserLocationWhiteCircle" style={styles.background} />
      <CircleLayer
        key="mapboxUserLocationBlueCircle"
        id="mapboxUserLocationBlueCircle"
        aboveLayerID="mapboxUserLocationWhiteCircle"
        style={styles.foreground}
      />
      <SymbolLayer
        id="userLocation"
        key="userLocation"
        style={{
          iconImage: 'location_arrow',
          iconSize: 1,
          iconAllowOverlap: true,
          iconPitchAlignment: 'map',
          iconRotate: heading,
          iconRotationAlignment: rotationAlignment,
          iconAnchor: 'bottom',
          iconOffset: Platform.OS === 'android' ? [0, sp(-2)] : [0, sp(-6)],
        }}
      />
      <Images images={{ location_arrow: require('@images/location_arrow.png') }} />
    </Annotation>
  );
};

const styles = {
  background: {
    circleRadius: 11,
    circleColor: Colors.WHITE,
    circlePitchAlignment: 'map',
  },
  foreground: {
    circleRadius: 8,
    circleColor: Colors.PRIMARY_BLUE,
    circlePitchAlignment: 'map',
  },
};

export default CustomUserLocation;
