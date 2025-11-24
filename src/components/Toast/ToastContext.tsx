import type { ToastMethods } from '@components/Toast';
import Toast from '@components/Toast';
import type { PropsWithChildren } from 'react';
import React, { useContext, useRef, useState } from 'react';

export type ToastContext = {
  show: (message: string, offsetY?: number) => void;
};

export const ToastContext = React.createContext<ToastContext>({
  show: () => {},
});

export const ToastProvider = ({ children }: PropsWithChildren) => {
  const toastRef = useRef<ToastMethods>(null);

  const [context] = useState<ToastContext>({
    show: (message: string, offsetY?: number) => {
      toastRef.current?.show(message, offsetY);
    },
  });

  return (
    <ToastContext.Provider value={context}>
      {children}
      <Toast ref={toastRef} />
    </ToastContext.Provider>
  );
};

export const useToast = () => useContext(ToastContext);
