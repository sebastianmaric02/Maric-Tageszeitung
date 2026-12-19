"use client";

import { useEffect, useRef, useState } from "react";
import { Pause, Play, Square } from "lucide-react";

type State = "idle" | "playing" | "paused";

/**
 * «Vorlesen»: liest die Zusammenfassungen mit der eingebauten Sprachausgabe des Geräts.
 * Kostenlos, ohne Schlüssel. Nicht unterstützt → der Knopf wird ausgeblendet.
 */
export function ReadAloud({ paragraphs, className = "" }: { paragraphs: string[]; className?: string }) {
  const [supported, setSupported] = useState(false);
  const [state, setState] = useState<State>("idle");
  const voiceRef = useRef<SpeechSynthesisVoice | null>(null);

  useEffect(() => {
    if (!("speechSynthesis" in window)) return;
    setSupported(true);
    const pick = () => {
      const voices = window.speechSynthesis.getVoices();
      voiceRef.current =
        voices.find((v) => v.lang === "de-CH") ??
        voices.find((v) => v.lang.startsWith("de")) ??
        null;
    };
    pick();
    window.speechSynthesis.addEventListener("voiceschanged", pick);
    return () => {
      window.speechSynthesis.removeEventListener("voiceschanged", pick);
      window.speechSynthesis.cancel();
    };
  }, []);

  if (!supported || paragraphs.length === 0) return null;

  const speak = () => {
    const synth = window.speechSynthesis;
    synth.cancel();
    paragraphs.forEach((text, i) => {
      const u = new SpeechSynthesisUtterance(text);
      u.lang = voiceRef.current?.lang ?? "de-CH";
      if (voiceRef.current) u.voice = voiceRef.current;
      u.rate = 1;
      if (i === paragraphs.length - 1) {
        u.onend = () => setState("idle");
        u.onerror = () => setState("idle");
      }
      synth.speak(u);
    });
    setState("playing");
  };

  const onPlay = () => {
    const synth = window.speechSynthesis;
    if (state === "paused") {
      synth.resume();
      setState("playing");
    } else if (state === "playing") {
      synth.pause();
      setState("paused");
    } else {
      speak();
    }
  };

  const onStop = () => {
    window.speechSynthesis.cancel();
    setState("idle");
  };

  const btn =
    "inline-flex items-center gap-2 border border-ink px-4 py-2 font-sans text-xs font-semibold uppercase tracking-wider text-ink hover:bg-ink hover:text-paper";

  return (
    <div className={`flex flex-wrap items-center gap-2 ${className}`}>
      <button type="button" onClick={onPlay} className={btn} aria-label={state === "playing" ? "Pause" : "Vorlesen"}>
        {state === "playing" ? <Pause className="h-4 w-4" aria-hidden /> : <Play className="h-4 w-4" aria-hidden />}
        {state === "playing" ? "Pause" : state === "paused" ? "Weiter" : "Anhören"}
      </button>
      {state !== "idle" && (
        <button type="button" onClick={onStop} className={btn} aria-label="Stopp">
          <Square className="h-4 w-4" aria-hidden />
          Stopp
        </button>
      )}
    </div>
  );
}
