import { createContext, useContext } from "react";
import { strings, type Lang, type Strings } from "./strings";

export type { Lang, Strings };
export const LANG_STORAGE_KEY = "rookie-knights-language-v1";
export const LANGS: readonly Lang[] = ["en", "zh"];

export const LangContext = createContext<Lang>("en");

export function useLang(): Lang {
  return useContext(LangContext);
}

export function useStrings(): Strings {
  return strings[useLang()];
}

function isLang(value: unknown): value is Lang {
  return LANGS.includes(value as Lang);
}

// A saved choice wins; otherwise follow the browser. Storage can be blocked, so never throw.
// Storage is resolved inside the try: with storage blocked, reading
// globalThis.localStorage itself throws a SecurityError.
export function initialLang(
  storage?: Pick<Storage, "getItem">,
  browserLanguages: readonly string[] = globalThis.navigator?.languages ?? [],
): Lang {
  try {
    const saved = (storage ?? globalThis.localStorage)?.getItem(
      LANG_STORAGE_KEY,
    );
    if (isLang(saved)) return saved;
  } catch {
    // Fall through to the browser preference.
  }
  const preferred = browserLanguages[0]?.toLowerCase() ?? "";
  return preferred.startsWith("zh") ? "zh" : "en";
}

export function saveLang(lang: Lang, storage?: Pick<Storage, "setItem">) {
  try {
    (storage ?? globalThis.localStorage)?.setItem(LANG_STORAGE_KEY, lang);
  } catch {
    // The choice still applies for this visit.
  }
}
