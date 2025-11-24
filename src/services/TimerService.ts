import Timer from '@utils/Timer';
import dayjs from 'dayjs';

type TimerOptions = {
  interval?: number; // miliseconds
  startDate?: Date;
};

type TimerStatus = 'idle' | 'paused' | 'ongoing';

export type TimerInfo = {
  status: TimerStatus;
  startTime: Date;
  endTime: Date;
  elapsedTime: number; // second
};

export type TimerUpdateListener = (timerInfo: TimerInfo) => void;

class TimerService {
  public status: TimerStatus = 'idle';
  private startTime?: Date;
  private pivotTime?: Date;
  private elapsedTime: number = 0; // 누적 운동 시간(second)
  private timerId: ReturnType<typeof setInterval> | null = null;
  private listeners: TimerUpdateListener[] = [];
  private options: TimerOptions = {
    interval: 1000,
  };

  constructor(info?: Partial<TimerInfo>) {
    this.status = info?.status ?? 'idle';
    this.startTime = info?.startTime;
    this.pivotTime = info?.startTime;
    this.elapsedTime = info?.elapsedTime ?? 0;
  }

  private handleIntervalUpdated = () => {
    const now = dayjs().toDate();

    const timerInfo: TimerInfo = {
      status: this.status,
      startTime: this.startTime!,
      endTime: now,
      elapsedTime: this.elapsedTime + dayjs(now).diff(this.pivotTime, 'second'),
    };

    this.listeners.forEach(fn => fn(timerInfo));
  };

  /**
   * 타이머를 동작시킨다.
   */
  start = (options?: TimerOptions) => {
    if (this.timerId) {
      return;
    }

    if (options) {
      this.options = { ...this.options, ...options };
    }

    const now = this.options.startDate ?? dayjs().toDate();

    this.status = 'ongoing';
    this.startTime = now;
    this.pivotTime = now;
    this.elapsedTime = 0;

    this.timerId = Timer.setInterval(this.handleIntervalUpdated, this.options?.interval ?? 1000);
  };

  /**
   * 타이머를 멈춘다.
   */
  pause = async () => {
    if (this.timerId) {
      await Timer.clearInterval(this.timerId).catch(() => {});
    }
    this.timerId = null;
    this.status = 'paused';

    const now = dayjs().toDate();
    this.elapsedTime += dayjs(now).diff(this.pivotTime, 'second');

    const timerInfo: TimerInfo = {
      status: this.status,
      startTime: this.startTime!,
      endTime: now,
      elapsedTime: this.elapsedTime,
    };

    this.listeners.forEach(fn => fn(timerInfo));
  };

  /**
   * 중단된 타이머를 재개한다.
   */
  resume = () => {
    this.status = 'ongoing';

    const now = dayjs().toDate();
    this.pivotTime = now;

    this.listeners.forEach(fn =>
      fn({
        status: this.status,
        startTime: this.startTime!,
        endTime: now,
        elapsedTime: this.elapsedTime,
      }),
    );

    this.timerId = Timer.setInterval(this.handleIntervalUpdated, this.options?.interval ?? 1000);
  };

  /**
   * 타이머를 리셋한다.
   */
  reset = async () => {
    if (this.timerId) {
      await Timer.clearInterval(this.timerId).catch(() => {});
    }
    this.timerId = null;
    this.status = 'idle';
    this.startTime = undefined;
    this.pivotTime = undefined;
    this.elapsedTime = 0;
  };

  /**
   * 콜백 함수를 등록하고 시간 정보가 업데이트 되면 이를 콜백을 통해서 수신받는다.
   * 사용후에는 꼭 콜백함수를 제거해주세요.
   */
  addListener = (fn: TimerUpdateListener) => {
    if (this.listeners.includes(fn)) {
      return;
    }

    this.listeners.push(fn);
    return () => {
      this.listeners = this.listeners.filter(listener => listener !== fn);
    };
  };
}

export default TimerService;
