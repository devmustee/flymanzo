"use client";

import React, { createContext, useContext, useEffect, useState } from "react";

interface CurrencyContextValue {
  currency: string;
  setCurrency: (code: string) => void;
  language: string;
  setLanguage: (code: string) => void;
}

type TranslateWindow = Window & {
  googleTranslateElementInit?: () => void;
  google?: { translate?: { TranslateElement: new (opts: object, id: string) => unknown } };
};

const LANGUAGE_CODES: Record<string, string> = { ENG: "en", FRA: "fr", ESP: "es", GER: "de" };

let translateLoading: Promise<void> | null = null;

/**
 * Google Translate is ~115 KB of script, so it loads only when someone picks another language
 * (or comes back with one already chosen), not on every page view.
 */
function loadGoogleTranslate(): Promise<void> {
  if (translateLoading) return translateLoading;
  translateLoading = new Promise<void>((resolve, reject) => {
    const w = window as TranslateWindow;
    w.googleTranslateElementInit = () => {
      if (w.google?.translate) {
        new w.google.translate.TranslateElement(
          { pageLanguage: "en", includedLanguages: "en,fr,es,de", autoDisplay: false },
          "google_translate_element"
        );
      }
      resolve();
    };
    const script = document.createElement("script");
    script.src = "https://translate.google.com/translate_a/element.js?cb=googleTranslateElementInit";
    script.async = true;
    script.onerror = () => {
      translateLoading = null;
      script.remove();
      reject(new Error("Google Translate failed to load"));
    };
    document.body.appendChild(script);
  });
  return translateLoading;
}

/** The widget's hidden <select> appears a moment after init. */
function waitForTranslateCombo(timeoutMs = 6000): Promise<HTMLSelectElement | null> {
  return new Promise((resolve) => {
    const started = Date.now();
    const check = () => {
      const select = document.querySelector<HTMLSelectElement>(".goog-te-combo");
      if (select) return resolve(select);
      if (Date.now() - started > timeoutMs) return resolve(null);
      window.setTimeout(check, 100);
    };
    check();
  });
}

/**
 * Right after the widget initialises it ignores the first change event or two, so re-send it until
 * Google marks <html> as translated (or untranslated, for English).
 */
function applyTranslation(select: HTMLSelectElement, target: string, attempt = 0) {
  const html = document.documentElement;
  const isTranslated = () => /\btranslated-(ltr|rtl)\b/.test(html.className);
  if (attempt > 0 && (target === "en" ? !isTranslated() : isTranslated())) return;
  if (attempt >= 8) return;
  select.value = target;
  select.dispatchEvent(new Event("change"));
  window.setTimeout(() => applyTranslation(select, target, attempt + 1), 400);
}

/** Google stores the active translation in a `googtrans` cookie, e.g. "/en/fr". */
function hasActiveTranslationCookie() {
  const match = document.cookie.match(/(?:^|;\s*)googtrans=([^;]*)/);
  return !!match && !/\/en$/.test(decodeURIComponent(match[1]));
}

const CurrencyContext = createContext<CurrencyContextValue>({
  currency: "NGN",
  setCurrency: () => {},
  language: "ENG",
  setLanguage: () => {},
});

export function CurrencyProvider({ children }: { children: React.ReactNode }) {
  const [currency, setCurrencyState] = useState("NGN");
  const [language, setLanguageState] = useState("ENG");

  useEffect(() => {
    queueMicrotask(() => {
      try {
        const savedCurrency = localStorage.getItem("manzo_currency");
        if (savedCurrency) setCurrencyState(savedCurrency);
        const savedLang = localStorage.getItem("manzo_language");
        if (savedLang) setLanguageState(savedLang);
        // Returning in another language: load the widget so it re-applies the translation.
        if ((savedLang && savedLang !== "ENG") || hasActiveTranslationCookie()) {
          loadGoogleTranslate().catch(() => {});
        }
      } catch {
        // Ignore storage errors
      }
    });
  }, []);

  const setCurrency = (code: string) => {
    setCurrencyState(code);
    try {
      localStorage.setItem("manzo_currency", code);
    } catch {
      // Ignore storage errors
    }
  };

  const setLanguage = (code: string) => {
    setLanguageState(code);
    try {
      localStorage.setItem("manzo_language", code);
    } catch {
      // Ignore storage errors
    }

    const target = LANGUAGE_CODES[code] || "en";
    // Nothing to undo if the page was never translated.
    if (target === "en" && !translateLoading && !hasActiveTranslationCookie()) return;

    loadGoogleTranslate()
      .then(() => waitForTranslateCombo())
      .then((select) => {
        if (select) applyTranslation(select, target);
      })
      .catch(() => {
        // Translation service unreachable; the page stays in English.
      });
  };

  return (
    <CurrencyContext.Provider value={{ currency, setCurrency, language, setLanguage }}>
      {children}
      {/* Hidden Google Translate container for seamless language switching */}
      <div id="google_translate_element" className="hidden" aria-hidden="true" />
    </CurrencyContext.Provider>
  );
}

export function useCurrency() {
  return useContext(CurrencyContext);
}
