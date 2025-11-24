import type { NativeModule } from 'react-native';
import { NativeEventEmitter, NativeModules } from 'react-native';
import type { Callback, ErrorCallback } from './index.d';

const { TimerModule } = NativeModules;

interface TimerModule extends NativeModule {
  setTimer: (id: number, millis: number, repeats: boolean) => Promise<void>;
  clearTimer: (id: number) => Promise<void>;
  TIMER_EVENT: string;
}

declare module 'react-native' {
  interface NativeModulesStatic {
    TimerModule: TimerModule;
  }
}

const eventEmitter = new NativeEventEmitter(TimerModule);
const timerDataMap = new Map<number, { callback: () => void; repeats: boolean }>();
let uniqueIdCounter = 0;

eventEmitter.addListener(TimerModule.TIMER_EVENT, id => {
  const timerData = timerDataMap.get(id);
  if (!timerData) {
    return;
  }

  const { callback, repeats } = timerData;
  if (!repeats) {
    timerDataMap.delete(id);
  }

  callback();
});

function setTimer(callback: Callback, millis: number, onError: ErrorCallback = () => {}, repeats: boolean) {
  const id = ++uniqueIdCounter;
  timerDataMap.set(id, { callback, repeats });
  TimerModule.setTimer(id, millis, repeats).catch(onError);

  return id;
}

async function clearTimer(id: number) {
  if (!timerDataMap.get(id)) {
    return;
  }

  timerDataMap.delete(id);
  await TimerModule.clearTimer(id);
}

class Timer {
  static setTimeout(callback: Callback, millis: number, onError?: ErrorCallback): number {
    return setTimer(callback, millis, onError, false);
  }

  static setInterval(callback: Callback, millis: number, onError?: ErrorCallback): number {
    return setTimer(callback, millis, onError, true);
  }

  static clearTimeout(id: number): Promise<void> {
    return clearTimer(id);
  }

  static clearInterval(id: number): Promise<void> {
    return clearTimer(id);
  }
}

export default Timer;
