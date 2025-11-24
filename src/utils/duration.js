import duration from 'dayjs/plugin/duration';
import { tr } from './intl';

export default (option, dayjsClass, dayjsFactory) => {
  // Initialize duration plugin first
  duration(option, dayjsClass, dayjsFactory);

  // Keep original duration function
  const originalDuration = dayjsFactory.duration;

  dayjsFactory.duration = function (input, unit) {
    // Create original duration instance
    const instance = originalDuration(input, unit);

    // Add custom function
    instance.customFormat = function (options) {
      let result = instance;
      const includeSecond = options?.includeSecond ?? false;

      const hours = Math.floor(instance.asHours());
      const minutes = instance.minutes();

      const formatter = (
        (hours >= 1 ? `H[${tr('time.hour')}] ` : '') +
        (minutes >= 1 ? `m[${tr('time.minute')}] ` : '') +
        (includeSecond ? `s[${tr('time.second')}]` : '')
      ).trim();

      return result.format(formatter);
    };

    return instance;
  };
};
