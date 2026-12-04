import { AnimatePresence, motion } from "framer-motion";
import { Bot, Headphones, Phone, PhoneOff, Send, Volume2, VolumeX, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import type { Order } from "@shared/types";
import { useStore } from "@/lib/store";
import { useT } from "@/lib/i18n";
import { cn } from "@/lib/utils";
import { Button } from "./ui/button";
import { Input } from "./ui/primitives";
import { callContext, detectIntent, supportReply, type SupportIntent } from "@/lib/support";
import { speak, stopSpeaking } from "@/lib/speech";

interface SupportMessage {
  id: string;
  from: "you" | "agent";
  text: string;
}

function clock(seconds: number) {
  const mins = Math.floor(seconds / 60);
  return `${mins}:${String(seconds % 60).padStart(2, "0")}`;
}

function CallOverlay({ order, onClose }: { order: Order | null; onClose: (seconds: number) => void }) {
  const { t, language } = useT();
  const [status, setStatus] = useState<"connecting" | "live">("connecting");
  const [muted, setMuted] = useState(false);
  const [seconds, setSeconds] = useState(0);
  const [voice] = useState("speechSynthesis" in window);
  const startedAt = useRef(Date.now());
  const greeting = t("call.hello");
  const context = callContext(language, order);

  useEffect(() => {
    const connect = window.setTimeout(() => setStatus("live"), 1400);
    const tick = window.setInterval(() => setSeconds(Math.floor((Date.now() - startedAt.current) / 1000)), 1000);
    return () => {
      window.clearTimeout(connect);
      window.clearInterval(tick);
      stopSpeaking();
    };
  }, []);

  useEffect(() => {
    if (status !== "live") return;
    if (muted) {
      stopSpeaking();
      return;
    }
    speak(`${greeting} ${context}`, language);
  }, [status, muted, language, greeting, context]);

  const end = () => {
    stopSpeaking();
    onClose(seconds);
  };

  return (
    <div className="fixed inset-0 z-[130] flex items-end justify-center bg-[#03040d]/80 p-3 backdrop-blur-md sm:items-center">
      <motion.div
        initial={{ opacity: 0, y: 24, scale: 0.98 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: 24, scale: 0.98 }}
        className="glass-strong w-full max-w-md overflow-hidden rounded-3xl shadow-2xl"
      >
        <div className="flex flex-col items-center gap-2.5 px-6 pb-4 pt-7 text-center">
          <div className="relative">
            <span aria-hidden className={cn("absolute -inset-4 rounded-full border border-primary/30", status === "live" && "animate-ping")} />
            <span aria-hidden className="absolute -inset-2 rounded-full border border-secondary/30" />
            <span className="relative grid h-16 w-16 place-items-center rounded-full bg-gradient-to-br from-primary via-secondary to-[#6d28d9] text-white shadow-2xl">
              <Bot className="h-7 w-7" aria-hidden />
            </span>
          </div>
          <p className="font-display text-lg font-semibold">{t("call.title")}</p>
          <p className="inline-flex items-center gap-2 text-xs text-muted-foreground">
            <span className={cn("h-2 w-2 rounded-full", status === "live" ? "bg-emerald-400" : "animate-pulse bg-amber-400")} aria-hidden />
            {t(status === "live" ? "call.connected" : "call.connecting")}
          </p>
          <p className="font-mono text-2xl tabular-nums" aria-live="off">
            {clock(seconds)}
          </p>
          <p className="text-[11px] text-muted-foreground">{t("call.note")}</p>
        </div>

        <div className="space-y-2 border-t border-border/60 px-5 py-3.5">
          <p className="text-[10px] font-semibold uppercase tracking-wide text-muted-foreground">{t("call.transcript")}</p>
          <div className="max-h-36 space-y-2 overflow-y-auto pr-1">
            {[greeting, context].map((line, index) => (
              <p key={index} className="rounded-2xl bg-white/[0.05] px-3 py-2 text-[12px] leading-relaxed">
                {line}
              </p>
            ))}
          </div>
          {!voice ? <p className="text-[11px] text-amber-300">{t("call.noVoice")}</p> : null}
        </div>

        <div className="flex items-center justify-center gap-2.5 border-t border-border/60 px-5 py-4">
          <Button variant="subtle" size="lg" aria-pressed={muted} aria-label={t(muted ? "call.unmute" : "call.mute")} onClick={() => setMuted((value) => !value)}>
            {muted ? <VolumeX className="h-4 w-4" aria-hidden /> : <Volume2 className="h-4 w-4" aria-hidden />}
            {t(muted ? "call.unmute" : "call.mute")}
          </Button>
          <Button variant="danger" size="lg" aria-label={t("call.end")} onClick={end}>
            <PhoneOff className="h-4 w-4" aria-hidden /> {t("call.end")}
          </Button>
        </div>
      </motion.div>
    </div>
  );
}

export function SupportBot() {
  const { orders } = useStore();
  const { t, language } = useT();
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState("");
  const [typing, setTyping] = useState(false);
  const [callOpen, setCallOpen] = useState(false);
  const [messages, setMessages] = useState<SupportMessage[]>([]);
  const scrollRef = useRef<HTMLDivElement>(null);
  const latest = orders[0] ?? null;

  useEffect(() => {
    if (!open || messages.length > 0) return;
    setMessages([{ id: "greeting", from: "agent", text: t("support.greeting") }]);
  }, [open, messages.length, t]);

  const langRef = useRef(language);
  useEffect(() => {
    if (langRef.current === language) return;
    langRef.current = language;
    setMessages([{ id: `greeting-${language}`, from: "agent", text: t("support.greeting") }]);
    setTyping(false);
    setDraft("");
  }, [language, t]);

  useEffect(() => {
    const el = scrollRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [messages, typing, open]);

  const ask = (text: string, intent?: SupportIntent) => {
    const value = text.trim();
    if (!value) return;
    setMessages((current) => [...current, { id: `${Date.now()}-you`, from: "you", text: value }]);
    setDraft("");
    const resolved = intent ?? detectIntent(value, language);
    if (resolved === "human") {
      setCallOpen(true);
      return;
    }
    setTyping(true);
    window.setTimeout(() => {
      setMessages((current) => [
        ...current,
        { id: `${Date.now()}-agent`, from: "agent", text: supportReply(resolved, language, latest) },
      ]);
      setTyping(false);
    }, 550);
  };

  const endCall = (seconds: number) => {
    setCallOpen(false);
    setMessages((current) => [
      ...current,
      { id: `${Date.now()}-call`, from: "agent", text: t("call.summary", { duration: clock(seconds) }) },
    ]);
  };

  const chips: { key: string; intent: SupportIntent }[] = [
    { key: "support.q1", intent: "status" },
    { key: "support.q2", intent: "eta" },
    { key: "support.q3", intent: "returns" },
    { key: "support.q4", intent: "cancel" },
  ];

  return (
    <>
      {!open ? (
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="fixed bottom-5 right-4 z-[120] inline-flex items-center gap-2 rounded-full bg-primary px-4 py-3 text-sm font-semibold text-primary-foreground shadow-2xl shadow-primary/30 transition hover:brightness-110"
        >
          <Headphones className="h-4 w-4" aria-hidden />
          {t("support.open")}
        </button>
      ) : null}

      <AnimatePresence>
        {open ? (
          <motion.aside
            initial={{ opacity: 0, y: 16, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 16, scale: 0.98 }}
            aria-label={t("support.title")}
            className="glass-strong fixed bottom-4 right-3 z-[120] flex h-[min(33rem,calc(100dvh-2rem))] w-[min(23rem,calc(100vw-1.5rem))] flex-col overflow-hidden rounded-3xl shadow-2xl"
          >
            <div className="flex items-center gap-2 border-b border-border/60 bg-white/[0.03] px-3.5 py-3">
              <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-gradient-to-br from-primary to-secondary text-white">
                <Bot className="h-4 w-4" aria-hidden />
              </span>
              <div className="min-w-0 flex-1">
                <p className="truncate font-display text-sm font-semibold">{t("support.title")}</p>
                <p className="truncate text-[11px] text-muted-foreground">{t("support.subtitle")}</p>
              </div>
              <Button size="icon-sm" variant="ghost" aria-label={t("support.close")} onClick={() => setOpen(false)}>
                <X className="h-4 w-4" aria-hidden />
              </Button>
            </div>

            <div ref={scrollRef} className="min-h-0 flex-1 space-y-2.5 overflow-y-auto px-3.5 py-3">
              {messages.map((message) => (
                <div key={message.id} className={cn("flex flex-col gap-0.5", message.from === "you" ? "items-end" : "items-start")}>
                  <span className="px-1 text-[10px] uppercase tracking-wide text-muted-foreground/70">
                    {t(message.from === "you" ? "support.you" : "support.agent")}
                  </span>
                  <p
                    className={cn(
                      "max-w-[88%] rounded-2xl px-3 py-2 text-[12.5px] leading-relaxed",
                      message.from === "you" ? "bg-primary text-primary-foreground" : "bg-white/[0.06] text-foreground",
                    )}
                  >
                    {message.text}
                  </p>
                </div>
              ))}
              {typing ? (
                <div className="flex w-fit gap-1 rounded-2xl bg-white/[0.06] px-3 py-2.5" aria-live="polite">
                  <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-muted-foreground [animation-delay:-0.2s]" />
                  <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-muted-foreground [animation-delay:-0.1s]" />
                  <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-muted-foreground" />
                </div>
              ) : null}
            </div>

            <div className="flex gap-1.5 overflow-x-auto border-t border-border/60 px-3 py-2 no-scrollbar">
              {chips.map((chip) => (
                <button
                  key={chip.key}
                  type="button"
                  onClick={() => ask(t(chip.key), chip.intent)}
                  className="shrink-0 rounded-full border border-border/70 bg-white/[0.04] px-2.5 py-1 text-[11px] text-muted-foreground transition hover:border-primary/50 hover:text-foreground"
                >
                  {t(chip.key)}
                </button>
              ))}
            </div>

            <Button variant="subtle" size="sm" className="mx-3 mb-1.5" onClick={() => setCallOpen(true)}>
              <Phone className="h-3.5 w-3.5" aria-hidden /> {t("support.call")}
            </Button>

            <form
              onSubmit={(event) => {
                event.preventDefault();
                ask(draft);
              }}
              className="flex items-center gap-2 border-t border-border/60 px-3 py-2.5"
            >
              <Input
                value={draft}
                onChange={(event) => setDraft(event.target.value)}
                placeholder={t("support.placeholder")}
                aria-label={t("support.placeholder")}
                className="h-9 text-xs"
              />
              <Button type="submit" size="icon-sm" aria-label={t("support.send")} disabled={!draft.trim()}>
                <Send className="h-3.5 w-3.5" aria-hidden />
              </Button>
            </form>
          </motion.aside>
        ) : null}
      </AnimatePresence>

      <AnimatePresence>{callOpen ? <CallOverlay order={latest} onClose={endCall} /> : null}</AnimatePresence>
    </>
  );
}
