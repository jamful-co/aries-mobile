import Bugsnag from '@bugsnag/react-native';
import { useCallback, useEffect, useState } from 'react';
import type { Location, LocationError } from 'react-native-background-geolocation';
import BackgroundGeolocation from 'react-native-background-geolocation';

let lastKnownLocation: Location | undefined;

const useCurrentLocation = () => {
  const [currentLocation, setCurrentLocation] = useState<Location | undefined>(lastKnownLocation);

  const handleLocationSuccess = useCallback((location: Location) => {
    lastKnownLocation = location;
    setCurrentLocation(location);
  }, []);

  const handleLocationError = useCallback((error: LocationError) => {
    let errorMessage = 'Location unknown';

    switch (error) {
      case 1:
        errorMessage = 'Location permission denied';
        break;

      case 2:
        errorMessage = 'Network error';
        break;

      case 3:
        errorMessage = 'Attempt to initiate location-services in background with WhenInUse authorization';
        break;

      case 408:
        errorMessage = 'Location timeout';
        break;

      case 499:
        errorMessage = 'Location request cancelled';
        break;

      default:
        break;
    }

    Bugsnag.notify({ name: 'Location Error', message: errorMessage });
  }, []);

  useEffect(() => {
    BackgroundGeolocation.getCurrentPosition({
      timeout: 3, // 3 seconds
      maximumAge: 5000, // Accept the last-known-location if not older than 5000 ms.
    }).then(handleLocationSuccess, handleLocationError);
  }, [handleLocationError, handleLocationSuccess]);

  useEffect(() => {
    const subscription = BackgroundGeolocation.onLocation(handleLocationSuccess, handleLocationError);

    return () => {
      subscription.remove();
    };
  }, [handleLocationError, handleLocationSuccess]);

  return currentLocation;
};

export default useCurrentLocation;
