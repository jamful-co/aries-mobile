import { PopupContext } from '@components/Popup/PopupContext';
import { useContext } from 'react';

const usePopup = () => useContext(PopupContext);

export default usePopup;
