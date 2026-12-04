import type { LangCode } from "../i18n";
import { CATEGORY_LABELS } from "../catalogue";
import { UI_CHROME, type Dict } from "./ui-chrome";
import { localiseData } from "./data";
import { EN_PAGES } from "./pages-en";
import { TE_PAGES } from "./pages-te";
import { HI_PAGES } from "./pages-hi";
import { TA_PAGES } from "./pages-ta";
import { KN_PAGES } from "./pages-kn";
import { ML_PAGES } from "./pages-ml";
import { BN_PAGES } from "./pages-bn";
import { MR_PAGES } from "./pages-mr";
import { TE_CONTENT } from "./content-te";
import { HI_CONTENT } from "./content-hi";
import { TA_CONTENT } from "./content-ta";
import { KN_CONTENT } from "./content-kn";
import { ML_CONTENT } from "./content-ml";
import { BN_CONTENT } from "./content-bn";
import { MR_CONTENT } from "./content-mr";
import { CHECKOUT } from "./checkout";

export const STRINGS: Record<LangCode, Dict> = {
  en: { ...UI_CHROME.en, ...EN_PAGES, ...CHECKOUT.en },
  te: { ...UI_CHROME.te, ...TE_PAGES, ...TE_CONTENT, ...CHECKOUT.te },
  hi: { ...UI_CHROME.hi, ...HI_PAGES, ...HI_CONTENT, ...CHECKOUT.hi },
  ta: { ...UI_CHROME.ta, ...TA_PAGES, ...TA_CONTENT, ...CHECKOUT.ta },
  kn: { ...UI_CHROME.kn, ...KN_PAGES, ...KN_CONTENT, ...CHECKOUT.kn },
  ml: { ...UI_CHROME.ml, ...ML_PAGES, ...ML_CONTENT, ...CHECKOUT.ml },
  bn: { ...UI_CHROME.bn, ...BN_PAGES, ...BN_CONTENT, ...CHECKOUT.bn },
  mr: { ...UI_CHROME.mr, ...MR_PAGES, ...MR_CONTENT, ...CHECKOUT.mr },
};

export type Vars = Record<string, string | number>;

/** Look a string up in one language, falling back to English, then the key. */
export function tr(lang: string, key: string, vars?: Vars, fallback?: string): string {
  const table = STRINGS[(lang as LangCode) in STRINGS ? (lang as LangCode) : "en"];
  let text = table[key] ?? STRINGS.en[key] ?? fallback ?? key;
  if (vars) {
    for (const [name, value] of Object.entries(vars)) {
      text = text.split(`{${name}}`).join(String(value));
    }
  }
  return text;
}

export function catLabel(category: string, lang: string): string {
  return tr(lang, `cat.${category}`, undefined, CATEGORY_LABELS[category] ?? category);
}

export function tagLabel(tag: string, lang: string): string {
  return tr(lang, `tag.${tag}`, undefined, tag);
}

export function colourLabel(colour: string, lang: string): string {
  return tr(lang, `colour.${colour}`, undefined, colour);
}

export function specLabel(key: string, lang: string): string {
  return tr(lang, `spec.${key}`, undefined, key);
}

/**
 * Catalogue text (product names, spec values, sizes) in the selected language.
 * Brand names, model numbers and units keep their original form.
 */
export function dataText(text: string, lang: string): string {
  return localiseData(text, lang);
}

export { localiseData } from "./data";
