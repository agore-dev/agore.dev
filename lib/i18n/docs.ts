import { defineI18n } from 'fumadocs-core/i18n';

/**
 * Every locale is explicit in every URL (`/en/...`, `/zh/...`), so the static
 * export has no hidden default locale and no middleware rewrite.
 *
 * `parser: 'dir'` means content is grouped by language folders:
 * `content/skill/en/...` and `content/skill/zh/...` (same for eval).
 *
 * `fallbackLanguage: 'zh'` is what keeps `agore-eval` usable in English: the
 * eval repository only ships Chinese docs today, so English URLs are served
 * from the Chinese source under an `/en/...` URL. The skill content exists in
 * both languages, so the fallback never triggers there.
 */
export const docsI18n = defineI18n({
  defaultLanguage: 'en',
  languages: ['en', 'zh'],
  hideLocale: 'never',
  parser: 'dir',
  fallbackLanguage: 'zh',
});

export type Language = (typeof docsI18n.languages)[number];
