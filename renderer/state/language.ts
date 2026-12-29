import { hookstate, useHookstate } from "@hookstate/core";
import { Language } from "../../models/UserConfig";
import { TextKey, translate } from "../../models/i18n";

const LANGUAGE = hookstate<Language>("ru");

export function setLanguage(lang: Language) {
  LANGUAGE.set(lang);
  document.documentElement.lang = lang;
}

export function useLanguage() {
  const lang = useHookstate(LANGUAGE).get() as Language;
  return { lang, t: (key: TextKey, n?: number) => translate(lang, key, n) };
}
