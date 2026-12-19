"use client";

import React, { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Keyboard, Mic, MicOff, Minus, Phone, PhoneOff, Send, Volume2, VolumeX } from "lucide-react";
import { MascotArt } from "@/components/mascot-art";

type CallState = "incoming" | "connected" | "ended";
type VoiceState = "idle" | "recording" | "thinking" | "speaking" | string;

interface Props {
  callState: CallState;
  duration: string;
  voiceState: VoiceState;
  transcript: string;
  notice?: string | null;
  isMuted: boolean;
  voiceMode: "en" | "ta";
  inputText: string;
  onInputChange: (v: string) => void;
  onSubmitText: (e: React.FormEvent) => void;
  onAccept: () => void;
  onDecline: () => void;
  onEnd: () => void;
  onMinimize: () => void;
  onToggleMute: () => void;
  onVoiceMode: (m: "en" | "ta") => void;
  onMic: () => void;
  conversationRef?: React.RefObject<HTMLDivElement | null>;
  /** Rendered conversation (bubbles, product cards) */
  children: React.ReactNode;
}

const STATUS: Record<string, string> = {
  recording: "Listening…",
  thinking: "Thinking…",
  speaking: "Speaking…",
};

/** Animated voice-wave bars; bars move only while someone is talking. */
function VoiceWave({ active, tone }: { active: boolean; tone: "user" | "ai" }) {
  return (
    <div className="flex h-6 items-center gap-[3px]" aria-hidden="true">
      {Array.from({ length: 9 }, (_, i) => (
        <motion.span
          key={i}
          className={`w-[3px] rounded-full ${tone === "user" ? "bg-emerald-400" : "bg-[#C89B3C]"}`}
          animate={active ? { height: [4, 8 + ((i * 7) % 16), 5, 14 - (i % 4) * 2, 4] } : { height: 4 }}
          transition={active ? { duration: 0.9, repeat: Infinity, delay: i * 0.06, ease: "easeInOut" } : { duration: 0.2 }}
        />
      ))}
    </div>
  );
}

/** Round phone-style action button with a label underneath. */
function RoundButton({
  label,
  onClick,
  className,
  children,
  size = "md",
  pressed,
  type = "button",
}: {
  label: string;
  onClick?: () => void;
  className: string;
  children: React.ReactNode;
  size?: "md" | "lg";
  pressed?: boolean;
  type?: "button" | "submit";
}) {
  const dim = size === "lg" ? "h-16 w-16" : "h-12 w-12";
  return (
    <div className="flex flex-col items-center gap-1.5">
      <motion.button
        type={type}
        whileTap={{ scale: 0.88 }}
        onClick={onClick}
        aria-label={label}
        aria-pressed={pressed}
        className={`${dim} flex items-center justify-center rounded-full text-white shadow-lg transition-colors ${className}`}
      >
        {children}
      </motion.button>
      <span className="text-[11px] font-medium text-white/70">{label}</span>
    </div>
  );
}

export function VoiceCallScreen(p: Props) {
  const [typing, setTyping] = useState(false);
  const talking = p.voiceState === "recording" || p.voiceState === "speaking";

  return (
    <div className="relative flex h-full flex-col overflow-hidden bg-[#1E1511] text-white">
      {/* Background: deep crimson glow behind the caller */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-[radial-gradient(120%_70%_at_50%_0%,#9E1830_0%,#5A0919_45%,#1E1511_100%)]" />
      <div aria-hidden="true" className="kolam-dots pointer-events-none absolute inset-0 opacity-10" />

      {/* Top bar */}
      <div className="relative z-10 flex items-center justify-between px-4 pt-[max(env(safe-area-inset-top),0.75rem)] pb-1">
        <span className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#DFB75A]">HM Voice Desk</span>
        <button
          type="button"
          onClick={p.onMinimize}
          aria-label="Minimise call"
          className="flex h-9 w-9 items-center justify-center rounded-full bg-white/10 text-white transition hover:bg-white/20"
        >
          <Minus size={16} />
        </button>
      </div>

      <AnimatePresence mode="wait">
        {/* ───────── INCOMING ───────── */}
        {p.callState === "incoming" && (
          <motion.div
            key="incoming"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0, scale: 0.98 }}
            className="relative z-10 flex flex-1 flex-col items-center justify-between px-6 pb-[max(env(safe-area-inset-bottom),1.75rem)] pt-6"
          >
            <div className="flex flex-col items-center text-center">
              <div className="relative flex h-44 w-44 items-center justify-center">
                {[0, 1, 2].map((r) => (
                  <motion.span
                    key={r}
                    className="absolute inset-0 rounded-full border-2 border-[#C89B3C]/60"
                    initial={{ scale: 0.6, opacity: 0.8 }}
                    animate={{ scale: 1.35, opacity: 0 }}
                    transition={{ duration: 2.4, repeat: Infinity, delay: r * 0.8, ease: "easeOut" }}
                  />
                ))}
                <div className="relative flex h-36 w-36 items-center justify-center overflow-hidden rounded-full border-4 border-[#C89B3C] bg-[#FFFDF8]">
                  <MascotArt mood="vanakkam" size={140} motion="float" />
                </div>
              </div>
              <h2 className="mt-6 font-brand text-2xl font-bold tracking-wide">HM Fragrance Desk</h2>
              <motion.p
                className="mt-1 text-sm text-white/70"
                animate={{ opacity: [0.5, 1, 0.5] }}
                transition={{ duration: 1.6, repeat: Infinity }}
              >
                AI voice assistant · incoming call…
              </motion.p>
              <p className="mt-4 max-w-xs text-xs leading-relaxed text-white/55">
                Ask about fragrances, prices or your order. Speak in English or தமிழ்.
              </p>
            </div>

            <div className="flex w-full max-w-xs items-end justify-between">
              <RoundButton label="Decline" onClick={p.onDecline} size="lg" className="bg-[#E5383B] hover:bg-[#C81D25]">
                <PhoneOff size={26} />
              </RoundButton>
              <div className="flex flex-col items-center gap-1.5">
                <motion.button
                  type="button"
                  onClick={p.onAccept}
                  aria-label="Accept call"
                  whileTap={{ scale: 0.88 }}
                  animate={{ rotate: [0, -14, 14, -10, 10, 0], y: [0, -4, 0] }}
                  transition={{ duration: 1, repeat: Infinity, repeatDelay: 0.6 }}
                  className="relative flex h-16 w-16 items-center justify-center rounded-full bg-[#22C55E] text-white shadow-lg shadow-emerald-500/40 hover:bg-[#16A34A]"
                >
                  <motion.span
                    aria-hidden="true"
                    className="absolute inset-0 rounded-full bg-[#22C55E]"
                    animate={{ scale: [1, 1.5], opacity: [0.5, 0] }}
                    transition={{ duration: 1.4, repeat: Infinity }}
                  />
                  <Phone size={26} className="relative" />
                </motion.button>
                <span className="text-[11px] font-medium text-white/70">Accept</span>
              </div>
            </div>
          </motion.div>
        )}

        {/* ───────── CONNECTED ───────── */}
        {p.callState === "connected" && (
          <motion.div
            key="connected"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="relative z-10 flex min-h-0 flex-1 flex-col"
          >
            {/* Caller strip */}
            <div className="flex flex-col items-center px-4 pb-3 pt-1 text-center">
              <div className="relative flex h-16 w-16 items-center justify-center overflow-hidden rounded-full border-2 border-[#C89B3C] bg-[#FFFDF8]">
                <MascotArt mood="vanakkam" size={64} motion={p.voiceState === "speaking" ? "sway" : "breathe"} />
              </div>
              <h2 className="mt-2 font-brand text-base font-bold tracking-wide">HM Fragrance Desk</h2>
              <div className="mt-0.5 flex items-center gap-2 text-xs text-white/70">
                <span className="font-mono">{p.duration}</span>
                <span>·</span>
                <span>{STATUS[p.voiceState] ?? "Connected"}</span>
              </div>
              <div className="mt-2">
                <VoiceWave active={talking} tone={p.voiceState === "recording" ? "user" : "ai"} />
              </div>
              {/* Language switch */}
              <div className="mt-2 flex rounded-full bg-white/10 p-0.5 text-[11px] font-bold">
                {([
                  ["en", "English"],
                  ["ta", "தமிழ்"],
                ] as const).map(([m, label]) => (
                  <button
                    key={m}
                    type="button"
                    onClick={() => p.onVoiceMode(m)}
                    className={`rounded-full px-3 py-1 transition ${p.voiceMode === m ? "bg-[#C89B3C] text-[#302923]" : "text-white/70"}`}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>

            {/* Conversation (light card so product buttons stay readable) */}
            <div ref={p.conversationRef} className="mx-3 min-h-0 flex-1 overflow-y-auto overscroll-contain rounded-2xl bg-[#FFFDF8] p-3 text-[#302923]">{p.children}</div>

            {p.notice && (
              <p className="mx-3 mt-2 rounded-lg bg-rose-500/20 px-3 py-1.5 text-center text-[11px] font-semibold text-rose-100">{p.notice}</p>
            )}

            {/* Type a question instead of speaking */}
            <AnimatePresence>
              {typing && (
                <motion.form
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: "auto", opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  onSubmit={p.onSubmitText}
                  className="mx-3 mt-2 flex items-center gap-2 overflow-hidden"
                >
                  <input
                    autoFocus
                    value={p.voiceState === "recording" ? p.transcript : p.inputText}
                    readOnly={p.voiceState === "recording"}
                    onChange={(e) => p.onInputChange(e.target.value)}
                    placeholder="Type your question…"
                    className="min-w-0 flex-1 rounded-full bg-white/10 px-4 py-2.5 text-base sm:text-sm text-white placeholder:text-white/40 focus:outline-none focus:ring-2 focus:ring-[#C89B3C]"
                  />
                  <button
                    type="submit"
                    disabled={!p.inputText.trim()}
                    aria-label="Send"
                    className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#C89B3C] text-[#302923] disabled:opacity-40"
                  >
                    <Send size={16} />
                  </button>
                </motion.form>
              )}
            </AnimatePresence>

            {/* Live transcript while the customer speaks */}
            {p.voiceState === "recording" && p.transcript && !typing && (
              <p className="mx-4 mt-2 truncate text-center text-xs italic text-emerald-200">&ldquo;{p.transcript}&rdquo;</p>
            )}

            {/* Call controls */}
            <div className="flex items-end justify-around px-4 pb-[max(env(safe-area-inset-bottom),1.25rem)] pt-4">
              <RoundButton
                label={p.isMuted ? "Unmute" : "Mute"}
                onClick={p.onToggleMute}
                pressed={p.isMuted}
                className={p.isMuted ? "bg-white text-[#302923]" : "bg-white/15 hover:bg-white/25"}
              >
                {p.isMuted ? <VolumeX size={20} /> : <Volume2 size={20} />}
              </RoundButton>

              <RoundButton
                label={p.voiceState === "recording" ? "Stop" : p.voiceState === "speaking" ? "Interrupt" : "Speak"}
                onClick={p.onMic}
                size="lg"
                className={
                  p.voiceState === "recording"
                    ? "bg-emerald-500 ring-4 ring-emerald-300/40"
                    : p.voiceState === "speaking"
                      ? "bg-[#C89B3C] text-[#302923]"
                      : "bg-white/15 hover:bg-white/25"
                }
              >
                {p.voiceState === "recording" ? <MicOff size={24} /> : <Mic size={24} />}
              </RoundButton>

              <RoundButton
                label="Type"
                onClick={() => setTyping((t) => !t)}
                pressed={typing}
                className={typing ? "bg-white text-[#302923]" : "bg-white/15 hover:bg-white/25"}
              >
                <Keyboard size={20} />
              </RoundButton>

              <RoundButton label="Hang up" onClick={p.onEnd} className="bg-[#E5383B] hover:bg-[#C81D25]">
                <PhoneOff size={20} />
              </RoundButton>
            </div>
          </motion.div>
        )}

        {/* ───────── ENDED ───────── */}
        {p.callState === "ended" && (
          <motion.div
            key="ended"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="relative z-10 flex flex-1 flex-col items-center justify-center gap-3 text-center"
          >
            <span className="flex h-16 w-16 items-center justify-center rounded-full bg-[#E5383B]">
              <PhoneOff size={26} />
            </span>
            <h2 className="font-brand text-xl font-bold">Call ended</h2>
            <p className="font-mono text-sm text-white/60">{p.duration}</p>
            <p className="text-xs text-white/50">Thank you for calling HM Brand. Vanakkam!</p>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
