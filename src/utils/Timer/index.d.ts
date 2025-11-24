export type Callback = () => void;
export type ErrorCallback = (error: Error) => void;

export default class Timer {
  static setTimeout(
    callback: () => void,
    millis: number,
    onError?: (error: Error) => void,
  ): ReturnType<typeof setInterval>;
  static setInterval(
    callback: () => void,
    millis: number,
    onError?: (error: Error) => void,
  ): ReturnType<typeof setInterval>;
  static clearTimeout(id: ReturnType<typeof setInterval>): Promise<void>;
  static clearInterval(id: ReturnType<typeof setInterval>): Promise<void>;
}
