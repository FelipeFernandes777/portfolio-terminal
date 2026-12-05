"use client";

import { createContext, useContext } from "react";
import { copy } from "./index";
import { htmlLang, languageKey, locales, localPath, localizedUrl, type Lang } from "./locale";
import { profileFor } from "./profile";

export const LanguageContext = createContext<Lang>("pt");

export function useLanguage() {
  const lang = useContext(LanguageContext);
  return { lang, t: copy(lang), profile: profileFor(lang) };
}

export function switchLanguage(next: Lang) {
  try { localStorage.setItem(languageKey, next); } catch {}
  const path = localizedUrl(localPath(window.location.pathname), next);
  if (path !== window.location.pathname) window.location.assign(path + window.location.search + window.location.hash);
}

export function LanguageSwitch() {
  const { lang, t } = useLanguage();
  return (
    <div className="language-switch" role="group" aria-label={t.language}>
      {locales.map((value) => (
        <button key={value} type="button" lang={htmlLang(value)} aria-pressed={value === lang}
          title={value === "pt" ? "Português" : "English"}
          onClick={(event) => { event.stopPropagation(); switchLanguage(value); }}>
          {value.toUpperCase()}
        </button>
      ))}
    </div>
  );
}
