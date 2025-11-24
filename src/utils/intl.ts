import type { IntlConfig } from 'react-intl';
import { createIntl, createIntlCache } from 'react-intl';
import * as RNLocalize from 'react-native-localize';
import type { Translation } from '../translations';
import dayjs from 'dayjs';
import 'dayjs/locale/ko';
import Config from 'react-native-config';

type SUPPORTED_LANGUAGES = 'en' | 'ko';

const translations = {
  en: require('../translations/en.json'),
  ko: require('../translations/ko.json'),
} as { [key in SUPPORTED_LANGUAGES]: Record<keyof Translation, string> };

// fallback if no available language fits
const fallback = { languageTag: 'ko', isRTL: false };

const { languageTag } = RNLocalize.findBestLanguageTag(Object.keys(translations)) ?? fallback;
dayjs.locale(languageTag);

const config: IntlConfig =
  Config.APP_ENV === 'development'
    ? {
        defaultLocale: 'ko',
        locale: languageTag,
        messages: translations[languageTag],
      }
    : {
        locale: 'ko',
        messages: translations.ko,
      };

// This is optional but highly recommended
// since it prevents memory leak
const cache = createIntlCache();

const intl = createIntl(config, cache);

type TranslationParams = Parameters<(typeof intl)['formatMessage']>[1];

export const tr = (key: keyof Translation, params?: TranslationParams) => {
  const result = intl.formatMessage({ id: key, defaultMessage: translations.ko[key] }, params);
  return result?.toString() ?? '';
};

export default intl;
