"use client";

import Link from "next/link";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { memo, useEffect, useId, useRef, useState } from "react";
import {
  assistant,
  assistantContact,
  findAnswer,
  type AssistantAction,
  type AssistantAnswer,
} from "@/content/assistant";
import { Icon } from "@/components/ui/Icon";
import { cn } from "@/lib/cn";
import { MenuButton } from "./MenuButton";

/**
 * The floating buttons, in one column on the right (top to bottom):
 *   back to top (after ~600px of scrolling), chat, menu (below 1024px).
 * All 44px. Back to top floats above the column, so it never moves the others.
 * Rendered once in the root layout, outside anything animated, and never hidden
 * while the page scrolls or a card is swiped. Nothing typed in the chat is sent
 * anywhere or stored.
 */
export const FloatingActions = memo(function FloatingActions() {
  const [chatOpen, setChatOpen] = useState(false);
  const [showTop, setShowTop] = useState(false);
  const reduce = useReducedMotion();

  useEffect(() => {
    const onScroll = () => setShowTop(window.scrollY > 600);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <>
      <ChatPanel open={chatOpen} setOpen={setChatOpen} />
      {/* translateZ(0) keeps the column on its own layer on iPhones. On phones the
          open chat fills the screen, so the column steps aside. */}
      <div
        data-floating-column
        className={cn(
          "pointer-events-none fixed right-4 bottom-[calc(16px+env(safe-area-inset-bottom,0px))] z-50 flex transform-[translateZ(0)] flex-col items-center gap-3",
          chatOpen && "max-sm:hidden",
        )}
      >
        <AnimatePresence>
          {showTop && !chatOpen && (
            <motion.button
              type="button"
              onClick={() => window.scrollTo({ top: 0, behavior: reduce ? "auto" : "smooth" })}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              data-back-to-top
              className="floating-action pointer-events-auto absolute bottom-[calc(100%+12px)] flex h-11 w-11 items-center justify-center rounded-full border border-line bg-white text-navy shadow-[0_4px_12px_rgba(11,27,63,0.2)] hover:text-brand"
              aria-label="Back to top"
            >
              <Icon name="arrow" className="h-5 w-5 -rotate-90" />
            </motion.button>
          )}
        </AnimatePresence>
        <ChatButton open={chatOpen} setOpen={setChatOpen} />
        <MenuButton />
      </div>
    </>
  );
});

/** Puts focus back on the chat button once it is on screen again (phones hide it while chatting). */
const focusChatButton = () => requestAnimationFrame(() => document.querySelector<HTMLElement>("[data-chat-toggle]")?.focus());

function ChatButton({ open, setOpen }: { open: boolean; setOpen: (v: boolean) => void }) {
  return (
    <button
      type="button"
      data-chat-toggle
      onClick={() => {
        setOpen(!open);
        if (open) focusChatButton();
      }}
      aria-expanded={open}
      aria-label="Chat with us"
      aria-haspopup="dialog"
      className="floating-action pointer-events-auto flex h-11 w-11 items-center justify-center rounded-full bg-navy text-white shadow-[0_6px_18px_rgba(11,27,63,0.25)] transition-colors duration-200 hover:bg-[#16294f]"
    >
      <Icon name={open ? "close" : "chat"} className="h-5 w-5" />
    </button>
  );
}

type Message = { id: number; from: "bot" | "user"; text: string; actions?: AssistantAction[] };

function ChatPanel({ open, setOpen }: { open: boolean; setOpen: (v: boolean) => void }) {
  const titleId = useId();
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const nextId = useRef(2);
  const [input, setInput] = useState("");
  const [typing, setTyping] = useState(false);
  const [messages, setMessages] = useState<Message[]>([
    { id: 0, from: "bot", text: assistant.greeting },
    { id: 1, from: "bot", text: assistant.intro },
  ]);

  function close() {
    setOpen(false);
    focusChatButton();
  }

  // Escape closes; focus goes to the text box when opened.
  useEffect(() => {
    if (!open) return;
    const t = window.setTimeout(() => inputRef.current?.focus(), 60);
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        focusChatButton();
      }
    };
    document.addEventListener("keydown", onKey);
    return () => {
      window.clearTimeout(t);
      document.removeEventListener("keydown", onKey);
    };
  }, [open, setOpen]);

  // Keep the newest message in view.
  useEffect(() => {
    const el = listRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [messages, typing, open]);

  function ask(question: string, answer: AssistantAnswer) {
    const q = question.trim();
    if (!q || typing) return;
    setMessages((m) => [...m, { id: nextId.current++, from: "user", text: q }]);
    setTyping(true);
    window.setTimeout(() => {
      setMessages((m) => [...m, { id: nextId.current++, from: "bot", text: answer.text, actions: answer.actions }]);
      setTyping(false);
    }, 450);
  }

  function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!input.trim()) return;
    ask(input, findAnswer(input));
    setInput("");
  }

  return (
    <>
      <AnimatePresence>
        {open && (
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-labelledby={titleId}
            initial={{ opacity: 0, y: 16, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 16, scale: 0.98 }}
            transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
            className="fixed inset-0 z-50 flex h-dvh w-full origin-bottom-right flex-col overflow-hidden border-line bg-white sm:inset-x-auto sm:inset-y-auto sm:right-4 sm:bottom-[calc(128px+env(safe-area-inset-bottom,0px))] lg:bottom-[calc(72px+env(safe-area-inset-bottom,0px))] sm:h-auto sm:max-h-[min(36rem,calc(100dvh-7rem))] sm:w-[24rem] sm:rounded-card sm:border sm:shadow-soft"
          >
            {/* Header */}
            <div className="flex items-center gap-3 border-b border-line bg-white px-4 py-3.5 text-navy">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-btn bg-navy text-white">
                <Icon name="chat" className="h-5 w-5" />
              </span>
              <div className="min-w-0 flex-1">
                <h2 id={titleId} className="leading-tight font-semibold">
                  {assistant.name}
                </h2>
                <p className="text-xs text-muted">{assistant.label} · not a person</p>
              </div>
              <button
                type="button"
                onClick={close}
                aria-label="Close chat"
                className="flex h-11 w-11 shrink-0 items-center justify-center rounded-btn text-muted transition-colors hover:bg-surface hover:text-navy focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand sm:h-10 sm:w-10"
              >
                <Icon name="close" className="h-5 w-5" />
              </button>
            </div>

            {/* Messages */}
            <div
              ref={listRef}
              role="log"
              aria-live="polite"
              aria-label="Chat messages"
              className="flex-1 space-y-3 overflow-y-auto bg-surface px-4 py-4"
            >
              {messages.map((m) => (
                <div key={m.id} className={cn("flex", m.from === "user" ? "justify-end" : "justify-start")}>
                  <div
                    className={cn(
                      "max-w-[85%] rounded-card px-3.5 py-2.5 text-[0.95rem] leading-relaxed whitespace-pre-line",
                      m.from === "user"
                        ? "rounded-br-sm bg-brand text-white"
                        : "rounded-bl-sm border border-line bg-white text-navy",
                    )}
                  >
                    <span className="sr-only">{m.from === "user" ? "You: " : `${assistant.name}: `}</span>
                    {m.text}
                    {m.actions && m.actions.length > 0 && (
                      <div className="mt-3 flex flex-col gap-2">
                        {m.actions.map((a) => (
                          <ActionButton key={a.label} action={a} onNavigate={() => setOpen(false)} />
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              ))}
              {typing && (
                <div className="flex justify-start" aria-hidden="true">
                  <div className="flex gap-1 rounded-card rounded-bl-sm border border-line bg-white px-4 py-3">
                    {[0, 1, 2].map((i) => (
                      <span
                        key={i}
                        className="h-2 w-2 animate-bounce rounded-full bg-muted/50"
                        style={{ animationDelay: `${i * 120}ms` }}
                      />
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Quick questions */}
            <div className="border-t border-line bg-white px-3 pt-3">
              <p className="sr-only">Quick questions</p>
              <ul className="flex gap-2 overflow-x-auto pb-3 [scrollbar-width:thin]">
                {assistant.quickQuestions.map((q) => {
                  const answer = assistant.answers.find((a) => a.id === q.answer) ?? assistant.fallback;
                  return (
                    <li key={q.label} className="shrink-0">
                      <button
                        type="button"
                        onClick={() => ask(q.label, answer)}
                        disabled={typing}
                        className="rounded-btn border border-line bg-white px-3 py-1.5 text-sm font-medium whitespace-nowrap text-navy transition-colors hover:border-brand hover:text-brand disabled:opacity-50"
                      >
                        {q.label}
                      </button>
                    </li>
                  );
                })}
              </ul>
            </div>

            {/* Input */}
            <form onSubmit={onSubmit} className="border-t border-line bg-white px-3 pt-3 pb-2">
              <div className="flex items-center gap-2">
                <label htmlFor={`${titleId}-input`} className="sr-only">
                  Your question
                </label>
                <input
                  ref={inputRef}
                  id={`${titleId}-input`}
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  maxLength={200}
                  autoComplete="off"
                  placeholder={assistant.placeholder}
                  className="min-w-0 flex-1 rounded-btn border border-line bg-white px-3.5 py-3 text-base text-navy placeholder:text-placeholder focus:border-brand focus:ring-1 focus:ring-brand focus:outline-none"
                />
                <button
                  type="submit"
                  disabled={!input.trim() || typing}
                  className="flex h-12 w-12 shrink-0 items-center justify-center rounded-btn bg-brand text-white transition-colors hover:bg-brand-hover disabled:opacity-40"
                >
                  <Icon name="arrow" className="h-5 w-5" />
                  <span className="sr-only">Send</span>
                </button>
              </div>
              <p className="mt-2 text-center text-[0.72rem] text-muted">{assistant.privacyNote}</p>
            </form>
          </motion.div>
        )}
      </AnimatePresence>

    </>
  );
}

function ActionButton({ action, onNavigate }: { action: AssistantAction; onNavigate: () => void }) {
  const cls =
    "inline-flex min-h-10 items-center justify-center gap-2 rounded-btn px-3.5 py-2 text-sm font-semibold transition";
  if (action.type === "whatsapp") {
    const href = action.message
      ? `${assistantContact.whatsapp.href}?text=${encodeURIComponent(action.message)}`
      : assistantContact.whatsapp.href;
    return (
      <a href={href} target="_blank" rel="noopener noreferrer" className={cn(cls, "bg-brand text-white hover:bg-brand-hover")}>
        <Icon name="whatsapp" className="h-4 w-4" />
        {action.label}
        <span className="sr-only">(opens in a new tab)</span>
      </a>
    );
  }
  if (action.type === "phone") {
    return (
      <a href={assistantContact.phone.href} className={cn(cls, "border border-line bg-white text-navy hover:text-brand")}>
        <Icon name="phone" className="h-4 w-4" />
        {action.label}
      </a>
    );
  }
  return (
    <Link href={action.href} onClick={onNavigate} className={cn(cls, "border border-line bg-white text-navy hover:text-brand")}>
      {action.label}
      <Icon name="arrow" className="h-4 w-4" />
    </Link>
  );
}
