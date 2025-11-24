import type { Callback, ErrorCallback } from './index.d';

class Timer {
  static setTimeout(callback: Callback, millis: number, _?: ErrorCallback): ReturnType<typeof setInterval> {
    return setTimeout(callback, millis);
  }

  static setInterval(callback: Callback, millis: number, _?: ErrorCallback): ReturnType<typeof setInterval> {
    return setInterval(callback, millis);
  }

  static clearTimeout(id: string | number | NodeJS.Timeout): Promise<void> {
    clearTimeout(id);
    return Promise.resolve();
  }

  static clearInterval(id: string | number | NodeJS.Timeout): Promise<void> {
    clearTimeout(id);
    return Promise.resolve();
  }
}

export default Timer;
