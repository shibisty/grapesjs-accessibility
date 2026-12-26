import type { Editor } from 'grapesjs';

export interface AccessibilityLabels {
  button: string;
  title: string;
  intro: string;
  enabled: string;
  enabledHint: string;
  region: string;
  regionUs: string;
  regionEu: string;
  regionHint: string;
  color: string;
  position: string;
  positions: Record<string, string>;
  token: string;
  tokenHint: string;
  free: string;
  save: string;
  cancel: string;
}

const POS_EN = {
  bottom_right: 'Bottom right', bottom_left: 'Bottom left', bottom_center: 'Bottom centre', middle_right: 'Middle right',
  middle_left: 'Middle left', top_right: 'Top right', top_left: 'Top left', top_center: 'Top centre',
};

export const locales: Record<string, AccessibilityLabels> = {
  en: {
    button: 'Accessibility',
    title: 'Accessibility widget',
    intro: 'All in One Accessibility® by Skynet Technologies on every page of the site: text size and spacing, contrast and colours, readable fonts, a reading guide, stopped animations, a screen reader and more — chosen by each visitor.',
    enabled: 'On the site’s pages',
    enabledHint: 'Visitors see the accessibility button. Turn it off only if the site has its own accessibility tools.',
    region: 'Servers',
    regionUs: 'International (US)',
    regionEu: 'European Union (EU)',
    regionHint: 'For a site whose visitors are in the EU, its servers in the EU.',
    color: 'Button colour',
    position: 'Button position',
    positions: POS_EN,
    token: 'Licence key',
    tokenHint: 'Empty: the free widget (23 features). A paid subscription’s key unlocks the rest.',
    free: 'Free and paid features, licences',
    save: 'Save',
    cancel: 'Cancel',
  },
  ru: {
    button: 'Доступность',
    title: 'Виджет доступности',
    intro: 'All in One Accessibility® от Skynet Technologies на каждой странице сайта: размер и интервалы текста, контраст и цвета, читаемые шрифты, линейка чтения, остановка анимаций, чтение вслух и другое — каждый посетитель выбирает сам.',
    enabled: 'На страницах сайта',
    enabledHint: 'Посетители видят кнопку доступности. Выключайте, только если у сайта есть свои средства доступности.',
    region: 'Серверы',
    regionUs: 'Международные (США)',
    regionEu: 'Европейский союз (ЕС)',
    regionHint: 'Для сайта, чьи посетители в ЕС, — серверы в ЕС.',
    color: 'Цвет кнопки',
    position: 'Положение кнопки',
    positions: {
      bottom_right: 'Внизу справа', bottom_left: 'Внизу слева', bottom_center: 'Внизу по центру', middle_right: 'Посередине справа',
      middle_left: 'Посередине слева', top_right: 'Вверху справа', top_left: 'Вверху слева', top_center: 'Вверху по центру',
    },
    token: 'Лицензионный ключ',
    tokenHint: 'Пусто — бесплатный виджет (23 функции). Ключ платной подписки открывает остальные.',
    free: 'Бесплатные и платные функции, лицензии',
    save: 'Сохранить',
    cancel: 'Отмена',
  },
  uk: {
    button: 'Доступність',
    title: 'Віджет доступності',
    intro: 'All in One Accessibility® від Skynet Technologies на кожній сторінці сайту: розмір і інтервали тексту, контраст і кольори, читабельні шрифти, лінійка читання, зупинка анімацій, читання вголос та інше — кожен відвідувач обирає сам.',
    enabled: 'На сторінках сайту',
    enabledHint: 'Відвідувачі бачать кнопку доступності. Вимикайте, лише якщо сайт має власні засоби доступності.',
    region: 'Сервери',
    regionUs: 'Міжнародні (США)',
    regionEu: 'Європейський союз (ЄС)',
    regionHint: 'Для сайту, чиї відвідувачі в ЄС, — сервери в ЄС.',
    color: 'Колір кнопки',
    position: 'Положення кнопки',
    positions: {
      bottom_right: 'Внизу праворуч', bottom_left: 'Внизу ліворуч', bottom_center: 'Внизу по центру', middle_right: 'Посередині праворуч',
      middle_left: 'Посередині ліворуч', top_right: 'Вгорі праворуч', top_left: 'Вгорі ліворуч', top_center: 'Вгорі по центру',
    },
    token: 'Ліцензійний ключ',
    tokenHint: 'Порожньо — безкоштовний віджет (23 функції). Ключ платної підписки відкриває решту.',
    free: 'Безкоштовні та платні функції, ліцензії',
    save: 'Зберегти',
    cancel: 'Скасувати',
  },
};

/** The labels in the editor's language (English when it has none), with the caller's overrides. */
export function getLabels(editor: Editor, overrides: Partial<AccessibilityLabels> = {}): AccessibilityLabels {
  let lang = 'en';
  try {
    lang = String(editor.I18n?.getLocale?.() || 'en').slice(0, 2);
  } catch {
    /* no I18n */
  }
  return { ...(locales[lang] || locales.en), ...overrides };
}
