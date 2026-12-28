import { useCallback, useEffect, useRef, useState } from "react";
import type { Language } from "../types";

const SPEECH_LOCALES: Record<Language, string> = {
  en: "en-US",
  pt: "pt-PT",
};

/**
 * Voice quality varies a lot by browser and operating system. The default
 * voice is often the most robotic one, so prefer natural or neural voices
 * (Microsoft and Google ship the best ones) in the target language.
 */
const PREFERRED_VOICE_MARKERS = ["natural", "neural", "microsoft", "google"];

function voiceScore(voice: SpeechSynthesisVoice, language: Language): number {
  const name = voice.name.toLowerCase();
  const lang = voice.lang.toLowerCase().replace("_", "-");
  let score = 0;
  if (lang === SPEECH_LOCALES[language].toLowerCase()) score += 4;
  else if (lang.startsWith(language)) score += 2;
  else return -1;
  PREFERRED_VOICE_MARKERS.forEach((marker, index) => {
    if (name.includes(marker)) {
      score += PREFERRED_VOICE_MARKERS.length - index;
    }
  });
  if (voice.default) score += 1;
  return score;
}

function pickVoice(language: Language): SpeechSynthesisVoice | null {
  const voices = window.speechSynthesis.getVoices();
  let best: SpeechSynthesisVoice | null = null;
  let bestScore = -1;
  for (const voice of voices) {
    const score = voiceScore(voice, language);
    if (score > bestScore) {
      best = voice;
      bestScore = score;
    }
  }
  return bestScore >= 0 ? best : null;
}

// Browsers load the voice list asynchronously; warm it up early so the
// first Listen click already has the full list to choose from.
if ("speechSynthesis" in window) {
  window.speechSynthesis.getVoices();
  window.speechSynthesis.addEventListener("voiceschanged", () => {
    window.speechSynthesis.getVoices();
  });
}

/** Speaks text with the best browser voice available for the language. */
export function speak(text: string, language: Language): void {
  if (!("speechSynthesis" in window)) return;
  window.speechSynthesis.cancel();
  const utterance = new SpeechSynthesisUtterance(text);
  const voice = pickVoice(language);
  if (voice) utterance.voice = voice;
  utterance.lang = voice?.lang ?? SPEECH_LOCALES[language];
  utterance.rate = 0.98;
  window.speechSynthesis.speak(utterance);
}

interface RecognitionResultEvent {
  results: ArrayLike<
    ArrayLike<{ transcript: string }> & { isFinal?: boolean }
  >;
}

interface Recognition {
  lang: string;
  interimResults: boolean;
  continuous: boolean;
  onresult: ((event: RecognitionResultEvent) => void) | null;
  onend: (() => void) | null;
  onerror: (() => void) | null;
  start: () => void;
  stop: () => void;
}

type RecognitionConstructor = new () => Recognition;

function recognitionConstructor(): RecognitionConstructor | null {
  const w = window as unknown as Record<string, unknown>;
  const ctor = w.SpeechRecognition ?? w.webkitSpeechRecognition;
  return typeof ctor === "function"
    ? (ctor as RecognitionConstructor)
    : null;
}

/**
 * Dictation into the composer. The transcript is handed to the caller for
 * review and is never sent automatically.
 */
export function useDictation(
  language: Language,
  onTranscript: (text: string) => void,
) {
  const [supported] = useState(() => recognitionConstructor() !== null);
  const [listening, setListening] = useState(false);
  const recognitionRef = useRef<Recognition | null>(null);
  const callbackRef = useRef(onTranscript);
  callbackRef.current = onTranscript;

  useEffect(() => {
    return () => recognitionRef.current?.stop();
  }, []);

  const toggle = useCallback(() => {
    if (listening) {
      recognitionRef.current?.stop();
      return;
    }
    const Ctor = recognitionConstructor();
    if (!Ctor) return;
    const recognition = new Ctor();
    recognition.lang = SPEECH_LOCALES[language];
    recognition.interimResults = false;
    recognition.continuous = false;
    recognition.onresult = (event) => {
      const transcript = event.results[0]?.[0]?.transcript ?? "";
      if (transcript) callbackRef.current(transcript);
    };
    recognition.onend = () => setListening(false);
    recognition.onerror = () => setListening(false);
    recognitionRef.current = recognition;
    setListening(true);
    recognition.start();
  }, [language, listening]);

  return { supported, listening, toggle };
}

/**
 * Live interim transcript while recording in Real mode. The browser
 * speech recognizer shows words as they are spoken, so the user is
 * not talking into the void; when recording stops, the provider
 * transcript from the API replaces this interim text in the composer
 * for review. Never auto-sent. Silent fallback: when recognition is
 * unavailable or errors, interim stays empty and recording proceeds
 * exactly as before.
 */
export function useInterimTranscript(language: Language) {
  const [supported] = useState(() => recognitionConstructor() !== null);
  const [interim, setInterim] = useState("");
  const recognitionRef = useRef<Recognition | null>(null);

  useEffect(() => {
    return () => recognitionRef.current?.stop();
  }, []);

  const start = useCallback(() => {
    const Ctor = recognitionConstructor();
    if (!Ctor) return;
    try {
      const recognition = new Ctor();
      recognition.lang = SPEECH_LOCALES[language];
      recognition.interimResults = true;
      recognition.continuous = true;
      recognition.onresult = (event) => {
        let text = "";
        for (let i = 0; i < event.results.length; i++) {
          text += event.results[i]?.[0]?.transcript ?? "";
        }
        setInterim(text.trim());
      };
      recognition.onerror = () => undefined;
      recognition.onend = () => undefined;
      recognitionRef.current = recognition;
      recognition.start();
    } catch {
      // Recognition is a progressive enhancement; recording continues.
    }
  }, [language]);

  const stop = useCallback(() => {
    try {
      recognitionRef.current?.stop();
    } catch {
      // Already stopped.
    }
    recognitionRef.current = null;
  }, []);

  const clear = useCallback(() => setInterim(""), []);

  return { supported, interim, start, stop, clear };
}
