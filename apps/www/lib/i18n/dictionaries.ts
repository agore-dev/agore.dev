import { lang } from 'next/root-params';
import { notFound } from 'next/navigation';
import en, { type Dictionary } from './en';
import zh from './zh';
import type { Locale } from './config';

const dictionaries: Record<Locale, Dictionary> = { en, zh };

export function getDictionaryFor(locale: Locale): Dictionary {
  return dictionaries[locale];
}

export async function getI18n() {
  const value = await lang();
  const locale = value as Locale;
  const dict = dictionaries[locale];
  if (!dict) notFound();
  return { locale, dict };
}

export type { Dictionary };
