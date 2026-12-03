import { useEffect } from "react";
import { useStore } from "@/lib/store";
import { translateUiText, type LangCode } from "@shared/i18n";

const ATTRS = ["placeholder", "aria-label", "title", "alt"] as const;
const SKIP = new Set(["SCRIPT", "STYLE", "NOSCRIPT", "TEXTAREA", "INPUT", "OPTION", "CODE", "PRE"]);

export function LanguageTranslator() {
  const { language } = useStore();

  useEffect(() => {
    const root = document.getElementById("main");
    if (!root) return;
    const lang = language as LangCode;

    const translateNode = (node: Node) => {
      if (node.nodeType === Node.TEXT_NODE) {
        const parent = node.parentElement;
        if (!parent || SKIP.has(parent.tagName) || parent.closest("[data-no-translate]")) return;
        const raw = node.nodeValue ?? "";
        if (!raw.trim()) return;
        const next = translateUiText(raw, lang);
        if (next !== raw) node.nodeValue = next;
        return;
      }
      if (!(node instanceof Element) || SKIP.has(node.tagName) || node.closest("[data-no-translate]")) return;
      for (const attr of ATTRS) {
        const value = node.getAttribute(attr);
        if (!value) continue;
        const next = translateUiText(value, lang);
        if (next !== value) node.setAttribute(attr, next);
      }
      node.childNodes.forEach(translateNode);
    };

    const translateAll = () => root.childNodes.forEach(translateNode);
    translateAll();
    const observer = new MutationObserver((records) => {
      observer.disconnect();
      for (const record of records) {
        if (record.type === "characterData") translateNode(record.target);
        else record.addedNodes.forEach(translateNode);
      }
      observer.observe(root, { subtree: true, childList: true, characterData: true });
    });
    observer.observe(root, { subtree: true, childList: true, characterData: true });
    return () => observer.disconnect();
  }, [language]);

  return null;
}
