import { tr } from "@shared/l10n";
import type { Order } from "@shared/types";
import { cityLabel, etaDays, stageIndex, stageKey, stageLabel } from "./orders";

export type SupportIntent =
  | "status"
  | "eta"
  | "returns"
  | "refund"
  | "cancel"
  | "payment"
  | "invoice"
  | "delivery"
  | "human";

/** Words that are common to every language's keyword set. */
const BASE_KEYWORDS: Record<Exclude<SupportIntent, "human">, string[]> = {
  status: ["where is", "where's", "order status", "track", "my order", "status"],
  eta: ["when will", "when does", "arrive", "arrival", "how long", "eta", "delivery time"],
  returns: ["return", "exchange", "send back"],
  refund: ["refund", "money back", "refunded"],
  cancel: ["cancel", "cancellation"],
  payment: ["payment", "pay ", "upi", "card", "net banking"],
  invoice: ["invoice", "bill", "receipt"],
  delivery: ["shipping", "ship", "warehouse", "deliver"],
};

const BASE_HUMAN = ["call", "person", "agent", "human", "talk", "speak to"];

/** Split a localised phrase into searchable words (3+ chars). */
function wordsOf(phrase: string): string[] {
  return phrase
    .toLowerCase()
    .split(/[\s?.,!;:()\[\]"'“”‘’]+/)
    .map((word) => word.trim())
    .filter((word) => word.length >= 3);
}

/** Build the keyword set for one language, blending English + localised copy. */
function keywordsFor(lang: string): {
  keywords: Record<Exclude<SupportIntent, "human">, string[]>;
  human: string[];
} {
  const keywords = Object.fromEntries(
    Object.entries(BASE_KEYWORDS).map(([intent, words]) => [intent, [...words]]),
  ) as Record<Exclude<SupportIntent, "human">, string[]>;

  // The four quick questions are localised in every language; use both the
  // whole phrase and its words so paraphrases still match.
  const quick: Array<[Exclude<SupportIntent, "human">, string]> = [
    ["status", tr(lang, "support.q1")],
    ["eta", tr(lang, "support.q2")],
    ["returns", tr(lang, "support.q3")],
    ["cancel", tr(lang, "support.q4")],
  ];
  for (const [intent, phrase] of quick) {
    keywords[intent].push(phrase.toLowerCase(), ...wordsOf(phrase));
  }

  // Localised call affordance helps detect "I want to talk to someone".
  const callPhrase = tr(lang, "support.call");
  const human = [...BASE_HUMAN, callPhrase.toLowerCase(), ...wordsOf(callPhrase)];
  // The support.human answer names voice support; a few of its words are useful triggers.
  human.push(...wordsOf(tr(lang, "support.human")));

  return { keywords, human };
}

/** Best-effort intent from a typed message; quick chips pass an intent directly. */
export function detectIntent(text: string, lang: string = "en"): SupportIntent | null {
  const q = ` ${text.toLowerCase()} `;
  const { keywords, human } = keywordsFor(lang);
  if (human.some((word) => word && q.includes(word))) return "human";
  for (const [intent, words] of Object.entries(keywords)) {
    if (words.some((word) => word && q.includes(word))) return intent as SupportIntent;
  }
  return null;
}

function daysText(order: Order, lang: string): string {
  const days = etaDays(order.totalHours);
  return tr(lang, days === 1 ? "cart.day" : "cart.days", { n: days });
}

/** The assistant's answer, in the selected language, from the latest order. */
export function supportReply(intent: SupportIntent | null, lang: string, order: Order | null): string {
  const stage = order ? stageLabel(stageKey(stageIndex(order, Date.now())), lang) : "";
  const city = order ? cityLabel(order.city, lang) : "";

  switch (intent) {
    case "status":
      return order
        ? tr(lang, "support.status", {
            id: order.id,
            stage,
            city,
            eta: tr(lang, "support.eta", { days: daysText(order, lang), km: order.distanceKm }),
          })
        : tr(lang, "support.noOrder");
    case "eta":
      return order
        ? tr(lang, "support.eta", { days: daysText(order, lang), km: order.distanceKm })
        : tr(lang, "support.noOrder");
    case "cancel":
      return order && order.cancelledAt ? tr(lang, "orders.cancelled") : tr(lang, "support.cancel");
    case "returns":
      return tr(lang, "support.returns");
    case "refund":
      return tr(lang, "support.refund");
    case "payment":
      return tr(lang, "support.payment");
    case "invoice":
      return tr(lang, "support.invoice");
    case "delivery":
      return tr(lang, "support.delivery");
    case "human":
      return tr(lang, "support.human");
    default:
      // Never leave a question unanswered: fall back to the order's current
      // status (or the no-order prompt) and point at the topics we cover.
      if (order) {
        return `${tr(lang, "support.status", {
          id: order.id,
          stage,
          city,
          eta: tr(lang, "support.eta", { days: daysText(order, lang), km: order.distanceKm }),
        })} ${tr(lang, "support.fallback")}`;
      }
      return `${tr(lang, "support.noOrder")} ${tr(lang, "support.fallback")}`;
  }
}

/** Context line the AI reads at the start of a support call. */
export function callContext(lang: string, order: Order | null): string {
  if (!order) return tr(lang, "support.noOrder");
  return tr(lang, "call.orderLine", {
    id: order.id,
    stage: stageLabel(stageKey(stageIndex(order, Date.now())), lang),
    city: cityLabel(order.city, lang),
  });
}
