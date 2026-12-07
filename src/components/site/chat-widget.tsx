import { Link } from "@tanstack/react-router";
import { ArrowUp, X } from "lucide-react";
import { useCallback, useEffect, useId, useRef, useState, type FormEvent } from "react";

import { LogoMark, WhatsAppIcon } from "@/components/site/brand";
import { chatFallback, chatFaq, chatGreeting, type ChatFaq, type ChatLink } from "@/data/chatbot";
import { buildWhatsAppLink } from "@/lib/whatsapp";

type ChatMessage = { id: number; from: "bot" | "user"; text: string; link?: ChatLink };

/** How long the typing dots show before an answer appears. */
const TYPING_MS = 300;

const footerWhatsAppLink = buildWhatsAppLink("Bonjour Rotin Amis, j'ai une question.");

/** Lowercase, strip accents and punctuation: "Délais ?" -> "delais". */
function normalize(text: string) {
  return text
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}

/** The FAQ entry whose keywords best match a typed question, if any. Ties go to the first. */
function matchFaq(question: string): ChatFaq | undefined {
  const words = normalize(question).split(" ").filter(Boolean);
  const padded = ` ${words.join(" ")} `;
  let best: ChatFaq | undefined;
  let bestScore = 0;
  for (const entry of chatFaq) {
    let score = 0;
    for (const keyword of entry.keywords.map(normalize)) {
      if (!keyword) continue;
      const hit = keyword.includes(" ")
        ? padded.includes(` ${keyword} `)
        : keyword.length >= 5
          ? words.some((word) => word.startsWith(keyword))
          : words.includes(keyword);
      // A matched phrase ("sur mesure") counts for each of its words.
      if (hit) score += keyword.split(" ").length;
    }
    if (score > bestScore) {
      best = entry;
      bestScore = score;
    }
  }
  return best;
}

const linkClass =
  "mt-2.5 inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-[0.85rem] font-medium transition-colors";

function AnswerLink({ link, onNavigate }: { link: ChatLink; onNavigate: () => void }) {
  if (link.to) {
    return (
      <Link
        to={link.to}
        onClick={onNavigate}
        className={`${linkClass} bg-night text-background hover:bg-night-soft`}
      >
        {link.label}
        <span aria-hidden="true">→</span>
      </Link>
    );
  }
  return (
    <a
      href={link.href}
      target="_blank"
      rel="noopener noreferrer"
      className={`${linkClass} bg-gold text-night hover:brightness-105`}
    >
      <WhatsAppIcon className="size-4" />
      {link.label}
      <span className="sr-only"> (s'ouvre dans WhatsApp)</span>
    </a>
  );
}

/**
 * Static FAQ chat: quick-reply chips and keyword matching, no network. Anything it cannot
 * answer is handed over to WhatsApp with the visitor's own words.
 */
export function ChatWidget({ hidden = false }: { hidden?: boolean }) {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([
    { id: 0, from: "bot", text: chatGreeting },
  ]);
  const [typing, setTyping] = useState(false);
  const [draft, setDraft] = useState("");

  const launcherRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const nextId = useRef(1);
  const timer = useRef<number | undefined>(undefined);
  const returnFocus = useRef(false);

  const panelId = useId();
  const titleId = useId();
  const inputId = useId();

  /** Close and give focus back to the launcher (Esc, close button, launcher toggle). */
  const closeToLauncher = useCallback(() => {
    returnFocus.current = true;
    setOpen(false);
  }, []);

  // Focus the panel's close button on open; return focus to the launcher once it is shown again.
  useEffect(() => {
    if (open) {
      closeRef.current?.focus();
    } else if (returnFocus.current) {
      returnFocus.current = false;
      launcherRef.current?.focus();
    }
  }, [open]);

  // Esc closes, unless another dialog (selection drawer, mobile menu) is the one in focus.
  useEffect(() => {
    if (!open) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      const owner = (event.target as Element | null)?.closest?.('[role="dialog"]');
      if (owner && owner !== panelRef.current) return;
      closeToLauncher();
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [open, closeToLauncher]);

  // The mobile menu hides the launcher: close the panel with it.
  useEffect(() => {
    if (hidden) setOpen(false);
  }, [hidden]);

  useEffect(() => () => window.clearTimeout(timer.current), []);

  // Keep the latest message in view.
  useEffect(() => {
    const scroller = scrollRef.current;
    if (scroller) scroller.scrollTop = scroller.scrollHeight;
  }, [messages, typing, open]);

  const reply = useCallback((question: string, answer: { text: string; link?: ChatLink }) => {
    const userId = nextId.current++;
    const botId = nextId.current++;
    setMessages((current) => [...current, { id: userId, from: "user", text: question }]);
    setTyping(true);
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => {
      setTyping(false);
      setMessages((current) => [...current, { id: botId, from: "bot", ...answer }]);
    }, TYPING_MS);
  }, []);

  const askFaq = (entry: ChatFaq) => {
    if (typing) return;
    reply(entry.label, { text: entry.answer, ...(entry.link ? { link: entry.link } : {}) });
  };

  const onSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const question = draft.trim();
    if (!question || typing) return;
    setDraft("");
    const entry = matchFaq(question);
    reply(
      question,
      entry
        ? { text: entry.answer, ...(entry.link ? { link: entry.link } : {}) }
        : {
            text: `${chatFallback} : envoyez-la sur WhatsApp, l'équipe vous répondra directement.`,
            link: { label: "Envoyer sur WhatsApp", href: buildWhatsAppLink(question) },
          },
    );
  };

  return (
    <>
      <button
        ref={launcherRef}
        type="button"
        className={[
          "fixed right-[clamp(1rem,3vw,1.75rem)] bottom-[clamp(1rem,3vw,1.75rem)] z-[45] grid size-[3.6rem] place-items-center rounded-full",
          "bg-gold text-night shadow-[0_14px_30px_-12px_oklch(0.214_0.075_281.4/0.7)]",
          "transition-[transform,opacity] duration-200 hover:-translate-y-0.5 motion-reduce:transition-none",
          open ? "" : "motion-safe:animate-[wa-pulse_8s_ease-out_infinite]",
          // On phones the open panel covers the launcher: take it out of the tab order too.
          open ? "max-sm:invisible" : "",
          hidden ? "pointer-events-none scale-75 opacity-0" : "",
        ].join(" ")}
        aria-label={open ? "Fermer la discussion" : "Une question ? Discuter avec l'atelier"}
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-controls={open ? panelId : undefined}
        aria-hidden={hidden || undefined}
        tabIndex={hidden ? -1 : undefined}
        onClick={() => (open ? closeToLauncher() : setOpen(true))}
      >
        {open ? <X className="size-6" aria-hidden="true" /> : <LogoMark className="w-7" />}
      </button>

      {open && (
        <div
          ref={panelRef}
          id={panelId}
          role="dialog"
          aria-modal="false"
          aria-labelledby={titleId}
          className={[
            "fixed inset-x-0 bottom-0 z-[46] flex h-[min(85dvh,600px)] flex-col overflow-hidden",
            "rounded-t-2xl border border-linen bg-background font-sans text-foreground",
            "shadow-[0_24px_60px_-20px_oklch(0.214_0.075_281.4/0.55)]",
            "sm:inset-x-auto sm:right-[clamp(1rem,3vw,1.75rem)] sm:bottom-[calc(clamp(1rem,3vw,1.75rem)+4.3rem)]",
            "sm:h-[min(560px,calc(100dvh-8rem))] sm:w-[360px] sm:rounded-2xl",
            "motion-safe:animate-in motion-safe:fade-in-0 motion-safe:slide-in-from-bottom-3 motion-safe:duration-200",
          ].join(" ")}
        >
          <div className="on-dark flex items-center gap-3 bg-night px-4 py-3 text-background">
            <span className="grid size-10 flex-none place-items-center rounded-full bg-gold/15 text-gold">
              <LogoMark className="w-5" />
            </span>
            <div className="min-w-0 flex-1">
              <p id={titleId} className="font-display text-[1.3rem] leading-tight font-semibold">
                Atelier Rotin Amis
              </p>
              <p className="text-[0.78rem] text-background/75">
                Réponses rapides, et WhatsApp pour le reste
              </p>
            </div>
            <button
              ref={closeRef}
              type="button"
              onClick={closeToLauncher}
              className="grid size-10 flex-none place-items-center rounded-full transition-colors hover:bg-background/10"
              aria-label="Fermer la discussion"
            >
              <X className="size-5" aria-hidden="true" />
            </button>
          </div>

          <div
            ref={scrollRef}
            data-lenis-prevent
            className="flex-1 overflow-y-auto overscroll-contain px-4 py-4"
          >
            <div
              role="log"
              aria-live="polite"
              aria-relevant="additions"
              className="flex flex-col gap-3"
            >
              {messages.map((message) =>
                message.from === "bot" ? (
                  <div
                    key={message.id}
                    className="max-w-[88%] self-start rounded-2xl rounded-bl-md bg-card px-3.5 py-2.5 text-[0.92rem] leading-relaxed"
                  >
                    <span className="sr-only">L'atelier : </span>
                    {message.text}
                    {message.link && (
                      <div>
                        <AnswerLink link={message.link} onNavigate={() => setOpen(false)} />
                      </div>
                    )}
                  </div>
                ) : (
                  <div
                    key={message.id}
                    className="max-w-[80%] self-end rounded-2xl rounded-br-md bg-night px-3.5 py-2.5 text-[0.92rem] leading-relaxed text-background"
                  >
                    <span className="sr-only">Vous : </span>
                    {message.text}
                  </div>
                ),
              )}
              {typing && (
                <div className="flex items-center gap-1 self-start rounded-2xl rounded-bl-md bg-card px-4 py-3.5">
                  <span className="sr-only">L'atelier écrit…</span>
                  {[0, 1, 2].map((dot) => (
                    <span
                      key={dot}
                      aria-hidden="true"
                      className="size-1.5 rounded-full bg-honey motion-safe:animate-bounce"
                      style={{ animationDelay: `${dot * 120}ms` }}
                    />
                  ))}
                </div>
              )}
            </div>

            {!typing && (
              <div
                role="group"
                aria-label="Questions fréquentes"
                className="mt-4 flex flex-wrap gap-2"
              >
                {chatFaq.map((entry) => (
                  <button
                    key={entry.id}
                    type="button"
                    onClick={() => askFaq(entry)}
                    className="rounded-full border border-honey/60 bg-background px-3 py-1.5 text-[0.85rem] text-night transition-colors hover:border-night hover:bg-linen"
                  >
                    {entry.label}
                  </button>
                ))}
              </div>
            )}
          </div>

          <form
            onSubmit={onSubmit}
            className="flex items-center gap-2 border-t border-linen px-3 pt-2.5 pb-2"
          >
            <label htmlFor={inputId} className="sr-only">
              Votre question
            </label>
            <input
              id={inputId}
              value={draft}
              onChange={(event) => setDraft(event.target.value)}
              placeholder="Posez votre question…"
              autoComplete="off"
              enterKeyHint="send"
              maxLength={500}
              className="min-w-0 flex-1 rounded-full border border-linen bg-white/70 px-4 py-2 text-base text-foreground placeholder:text-foreground/60 sm:text-[0.92rem]"
            />
            <button
              type="submit"
              disabled={!draft.trim() || typing}
              aria-label="Envoyer la question"
              className="grid size-10 flex-none place-items-center rounded-full bg-night text-background transition-opacity disabled:opacity-40"
            >
              <ArrowUp className="size-5" aria-hidden="true" />
            </button>
          </form>

          <div className="flex items-center justify-between gap-3 px-4 pt-1 pb-[max(0.75rem,env(safe-area-inset-bottom))] text-[0.8rem]">
            <span className="text-foreground/75">Vous préférez écrire à l'équipe ?</span>
            <a
              href={footerWhatsAppLink}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-full bg-gold px-3 py-1.5 font-medium text-night transition hover:brightness-105"
            >
              <WhatsAppIcon className="size-4" />
              WhatsApp
              <span className="sr-only"> (s'ouvre dans WhatsApp)</span>
            </a>
          </div>
        </div>
      )}
    </>
  );
}
