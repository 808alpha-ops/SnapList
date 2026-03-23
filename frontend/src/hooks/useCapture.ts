import { useCallback, useState } from 'react';

export function useCapture() {
  const [isCameraReady, setIsCameraReady] = useState(false);

  const initializeCamera = useCallback(async () => {
    setIsCameraReady(true);
    return Promise.resolve();
  }, []);

  const stopCamera = useCallback(() => {
    setIsCameraReady(false);
  }, []);

  return {
    initializeCamera,
    isCameraReady,
    stopCamera,
  };
}
