import { useCallback, useState } from 'react';

const useForceUpdate = () => {
  const [, forceUpdate] = useState<{}>({});
  return useCallback((): void => {
    forceUpdate({});
  }, [forceUpdate]);
};

export default useForceUpdate;
