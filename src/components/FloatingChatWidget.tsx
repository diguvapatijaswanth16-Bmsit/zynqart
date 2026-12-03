import { useEffect, useRef, useState } from "react";
import { Bot, Loader2, MessageCircle, Send, X } from "lucide-react";
import { CHAT_WIDGET_COPY } from "@shared/i18n";
import type { ChatMessage } from "@shared/types";
import { streamChat } from "@/lib/api";
import { useStore } from "@/lib/store";

export function FloatingChatWidget() {
  const { language, needs } = useStore();
  const copy = CHAT_WIDGET_COPY[language] ?? CHAT_WIDGET_COPY.en;
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [draft, setDraft] = useState("");
  const [streaming, setStreaming] = useState("");
  const [busy, setBusy] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    scrollRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [messages, streaming, open]);

  async function sendMessage(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const content = draft.trim();
    if (!content || busy) return;
    const userMessage: ChatMessage = { role: "user", content, at: Date.now() };
    const history = [...messages, userMessage];
    setMessages(history);
    setDraft("");
    setStreaming("");
    setBusy(true);
    try {
      await streamChat(
        { messages: history.map(({ role, content: text }) => ({ role, content: text })), language, needs },
        {
          onDelta: (chunk) => setStreaming((current) => current + chunk),
          onResult: (result) => {
            setMessages((current) => [...current, {
              role: "assistant",
              content: result.message,
              recommendations: result.recommendations,
              needs: result.needs,
              at: Date.now(),
            }]);
            setStreaming("");
          },
          onError: () => undefined,
        },
      );
    } catch {
      setMessages((current) => [...current, { role: "assistant", content: copy.failed, at: Date.now() }]);
      setStreaming("");
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      {open ? (
        <section
          aria-label={copy.title}
          className="fixed bottom-24 right-4 z-[105] flex h-[min(34rem,calc(100dvh-8rem))] w-[min(23rem,calc(100vw-2rem))] flex-col overflow-hidden rounded-2xl border border-border/70 bg-background shadow-2xl sm:right-6"
        >
          <header className="flex items-center justify-between border-b border-border/70 bg-background/95 px-4 py-3">
            <div className="flex items-center gap-2.5">
              <span className="grid h-9 w-9 place-items-center rounded-xl bg-primary/15 text-primary"><Bot className="h-5 w-5" /></span>
              <div>
                <h2 className="text-sm font-semibold">{copy.title}</h2>
                <p className="text-[11px] text-muted-foreground">{copy.subtitle}</p>
              </div>
            </div>
            <button type="button" onClick={() => setOpen(false)} aria-label={copy.close} className="rounded-lg p-2 text-muted-foreground hover:bg-white/10"><X className="h-4 w-4" /></button>
          </header>
          <div className="min-h-0 flex-1 space-y-3 overflow-y-auto p-3">
            {messages.length === 0 ? (
              <div className="max-w-[90%] rounded-2xl rounded-tl-sm bg-white/[0.06] px-3 py-2.5 text-sm leading-relaxed">{copy.greeting}</div>
            ) : null}
            {messages.map((message, index) => (
              <div key={index} className={message.role === "user" ? "ml-auto max-w-[88%] rounded-2xl rounded-tr-sm bg-primary px-3 py-2.5 text-sm text-primary-foreground" : "max-w-[90%] whitespace-pre-wrap rounded-2xl rounded-tl-sm bg-white/[0.06] px-3 py-2.5 text-sm leading-relaxed"}>
                {message.content}
              </div>
            ))}
            {streaming ? <div className="max-w-[90%] whitespace-pre-wrap rounded-2xl rounded-tl-sm bg-white/[0.06] px-3 py-2.5 text-sm leading-relaxed">{streaming}</div> : null}
            {busy && !streaming ? <p className="flex items-center gap-2 text-xs text-muted-foreground"><Loader2 className="h-3.5 w-3.5 animate-spin" />{copy.thinking}</p> : null}
            <div ref={scrollRef} />
          </div>
          <div className="border-t border-border/70 p-3">
            <p className="mb-2 text-[10px] text-muted-foreground">{copy.powered}</p>
            <form onSubmit={sendMessage} className="flex items-end gap-2">
              <textarea
                value={draft}
                onChange={(event) => setDraft(event.target.value)}
                onKeyDown={(event) => { if (event.key === "Enter" && !event.shiftKey) { event.preventDefault(); event.currentTarget.form?.requestSubmit(); } }}
                rows={1}
                maxLength={1200}
                placeholder={copy.placeholder}
                aria-label={copy.placeholder}
                className="max-h-24 min-h-10 flex-1 resize-y rounded-xl border border-border/70 bg-white/5 px-3 py-2.5 text-sm outline-none focus:border-primary/60"
              />
              <button type="submit" disabled={busy || !draft.trim()} aria-label={copy.send} className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-primary text-primary-foreground disabled:opacity-50"><Send className="h-4 w-4" /></button>
            </form>
          </div>
        </section>
      ) : null}
      <button
        type="button"
        onClick={() => setOpen((value) => !value)}
        aria-label={open ? copy.close : copy.open}
        title={open ? copy.close : copy.open}
        className="fixed bottom-5 right-5 z-[106] grid h-14 w-14 place-items-center rounded-full bg-primary text-primary-foreground shadow-xl shadow-primary/30 transition hover:scale-105 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
      >
        {open ? <X className="h-6 w-6" /> : <MessageCircle className="h-6 w-6" />}
      </button>
    </>
  );
}
