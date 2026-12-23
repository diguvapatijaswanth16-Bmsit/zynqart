import { useState } from "react";

export function useT() {
  const [language, setLanguage] = useState("en");

  const t = (key: string, fallback?: string) => {
    if (fallback) return fallback;
    // Converts keys like "notfound.title" into readable text "Title"
    const lastPart = key.split(".").pop() || key;
    return lastPart.charAt(0).toUpperCase() + lastPart.slice(1);
  };

  return { t, language, setLanguage };
}
