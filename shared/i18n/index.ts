export type Language = "en" | "hi" | "te" | "ta" | "kn" | "ml" | "bn" | "mr";

export const LANGUAGES: { code: Language; label: string }[] = [
  { code: "en", label: "English" },
  { code: "hi", label: "Hindi" },
  { code: "te", label: "Telugu" },
  { code: "ta", label: "Tamil" },
  { code: "kn", label: "Kannada" },
  { code: "ml", label: "Malayalam" },
  { code: "bn", label: "Bengali" },
  { code: "mr", label: "Marathi" },
];

export function metaFor(_language?: string) {
  return {
    title: "PersonaLearn AI",
    description: "AI-powered personalized shopping and learning assistant",
  };
}
