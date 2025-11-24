import { useEffect, useState } from 'react';
import type { AppStateStatus } from 'react-native';
import { AppState } from 'react-native';

const useAppState = () => {
  const [appState, setAppState] = useState(AppState.currentState);

  useEffect(() => {
    const subscription = AppState.addEventListener('change', (newState: AppStateStatus) => {
      setAppState(newState);
    });

    return () => {
      subscription.remove();
    };
  }, []);

  return appState;
};

export default useAppState;
