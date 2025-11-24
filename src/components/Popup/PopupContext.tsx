import type { PopupMethods } from '@components/Popup';
import Popup from '@components/Popup';
import type { PropsWithChildren } from 'react';
import React, { useRef, useState } from 'react';

export type PopupInfo = {
  title: string;
  message: string;
  alignButtons?: 'horizontal' | 'vertical';
  buttons: {
    text: string;
    isActive?: boolean;
    onPress?: () => void;
  }[];
  enableScrimPressToClose?: boolean;
};

export type PopupContext = {
  open: (info: PopupInfo) => void;
  close: () => void;
};

export const PopupContext = React.createContext<PopupContext>({
  open: () => {},
  close: () => {},
});

export const PopupProvider = ({ children }: PropsWithChildren) => {
  const popupRef = useRef<PopupMethods>(null);

  const [context] = useState<PopupContext>({
    open: info => {
      popupRef.current?.open(info);
    },
    close: () => {
      popupRef.current?.close();
    },
  });

  return (
    <PopupContext.Provider value={context}>
      {children}
      <Popup ref={popupRef} />
    </PopupContext.Provider>
  );
};
