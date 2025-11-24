import { NativeEventEmitter } from 'react-native';

const eventEmitter = new NativeEventEmitter();

export type BroadcastEventType = 'WorkoutTimerUpdated';

type BroadcastListener = {
  WorkoutTimerUpdated: (authenticated: boolean) => void;
};

const BroadcastService = {
  addListener<T extends BroadcastEventType>(type: T, listener: BroadcastListener[T], context?: Object) {
    return eventEmitter.addListener(type, listener, context);
  },
  emit(eventType: BroadcastEventType, ...params: any[]) {
    return eventEmitter.emit(eventType, params);
  },
  removeAllListeners(eventType: BroadcastEventType) {
    return eventEmitter.removeAllListeners(eventType);
  },
  listenerCount(eventType: BroadcastEventType) {
    return eventEmitter.listenerCount(eventType);
  },
};

export default BroadcastService;
