import { useEffect, useRef, useState, type FormEvent } from "react";
import { Mic, Paperclip, SendHorizontal } from "lucide-react";
import { useLanguage } from "../i18n/LanguageContext";
import { useDictation, useInterimTranscript } from "../hooks/useSpeech";

interface ComposerProps {
  disabled: boolean;
  onSubmit: (text: string) => void;
  /**
   * Real mode: record audio and transcribe it through the API.
   * The transcript lands in the composer for review, never auto-sent.
   * Absent in Demo mode, where browser dictation is used instead.
   */
  onTranscribeRecording?: (audio: Blob, filename: string) => Promise<string>;
  /** Text to start with: an answer that could not be sent earlier. */
  restoredDraft?: string | null;
  /** Called when the user types, after which the draft is theirs. */
  onDraftEdited?: () => void;
  /** Demo only: an example answer the user can place in the box. */
  sampleAnswer?: string;
}

export function Composer({
  disabled,
  onSubmit,
  onTranscribeRecording,
  restoredDraft,
  onDraftEdited,
  sampleAnswer,
}: ComposerProps) {
  const { language, t } = useLanguage();
  const [draft, setDraft] = useState(restoredDraft ?? "");
  // An answer can also come back while the composer is open. Anything
  // dictated in the meantime stays after it.
  useEffect(() => {
    if (!restoredDraft) return;
    setDraft((prev) =>
      !prev || prev === restoredDraft ? restoredDraft : `${restoredDraft} ${prev}`,
    );
  }, [restoredDraft]);
  const [recording, setRecording] = useState(false);
  const [transcribing, setTranscribing] = useState(false);
  const recorderRef = useRef<MediaRecorder | null>(null);
  const dictation = useDictation(language, (transcript) => {
    setDraft((prev) => (prev ? `${prev} ${transcript}` : transcript));
  });
  // Real mode only: interim words while recording, replaced by the
  // provider transcript when recording stops. Demo is unchanged.
  const interimSpeech = useInterimTranscript(language);

  const toggleRecording = async () => {
    if (!onTranscribeRecording || transcribing) return;
    if (recording) {
      recorderRef.current?.stop();
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: true,
      });
      const recorder = new MediaRecorder(stream);
      const chunks: BlobPart[] = [];
      recorder.ondataavailable = (event) => chunks.push(event.data);
      recorder.onstop = () => {
        stream.getTracks().forEach((track) => track.stop());
        interimSpeech.stop();
        setRecording(false);
        const type = recorder.mimeType.split(";")[0] || "audio/webm";
        const blob = new Blob(chunks, { type });
        const extension = type.includes("mp4") ? "mp4" : "webm";
        setTranscribing(true);
        void onTranscribeRecording(blob, `recording.${extension}`)
          .then((transcript) => {
            interimSpeech.clear();
            if (transcript.trim()) {
              setDraft((prev) =>
                prev ? `${prev} ${transcript.trim()}` : transcript.trim(),
              );
            }
          })
          .catch(() => interimSpeech.clear())
          .finally(() => setTranscribing(false));
      };
      recorderRef.current = recorder;
      recorder.start();
      interimSpeech.start();
      setRecording(true);
    } catch {
      setRecording(false);
    }
  };

  const micActive = onTranscribeRecording ? recording : dictation.listening;
  const micSupported = onTranscribeRecording
    ? typeof MediaRecorder !== "undefined"
    : dictation.supported;

  const interim = onTranscribeRecording ? interimSpeech.interim : "";
  const shownDraft = interim
    ? draft
      ? `${draft} ${interim}`
      : interim
    : draft;

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    if (!draft.trim() || disabled) return;
    onSubmit(draft);
    setDraft("");
  };

  return (
    <form onSubmit={handleSubmit} className="border-t px-3 py-3.5 sm:px-4 md:px-6">
      <div className="flex items-center gap-2 rounded-xl border bg-background px-2 py-1.5 focus-within:ring-2 focus-within:ring-ring/40">
        <input
          data-testid="composer-input"
          value={shownDraft}
          onChange={(event) => {
            if (interim) return;
            setDraft(event.target.value);
            onDraftEdited?.();
          }}
          placeholder={
            transcribing
              ? t("real.transcribing")
              : recording
                ? t("real.recording")
                : dictation.listening
                  ? t("chat.micListening")
                  : t("chat.placeholder")
          }
          disabled={disabled}
          aria-label={t("chat.placeholder")}
          className="min-w-0 flex-1 bg-transparent px-2 py-1.5 text-sm outline-none placeholder:text-muted-foreground disabled:opacity-60"
        />
        <button
          type="button"
          title={t("chat.attach")}
          aria-label={t("chat.attach")}
          className="hidden shrink-0 rounded-lg p-2.5 text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground min-[420px]:block"
        >
          <Paperclip className="h-[18px] w-[18px]" aria-hidden />
        </button>
        <button
          type="button"
          onClick={() => {
            if (onTranscribeRecording) void toggleRecording();
            else dictation.toggle();
          }}
          disabled={!micSupported || disabled || transcribing}
          title={
            micSupported
              ? micActive
                ? t("chat.micListening")
                : t("chat.micStart")
              : t("chat.micUnsupported")
          }
          aria-label={t("chat.micStart")}
          aria-pressed={micActive}
          className={`shrink-0 rounded-lg p-2.5 transition-colors ${
            micActive
              ? "bg-primary text-primary-foreground"
              : "bg-secondary text-foreground hover:bg-accent"
          } disabled:cursor-not-allowed disabled:opacity-40`}
        >
          <Mic className="h-[18px] w-[18px]" aria-hidden />
        </button>
        <button
          type="submit"
          disabled={disabled || !draft.trim()}
          className="inline-flex shrink-0 items-center gap-1.5 rounded-lg bg-primary px-3.5 py-2.5 text-sm font-semibold text-primary-foreground transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-40 sm:px-4"
        >
          {t("chat.send")}
          <SendHorizontal className="h-4 w-4" aria-hidden />
        </button>
      </div>
      <div className="mt-2 flex items-center justify-between px-1 text-xs text-muted-foreground">
        <span>
          <span className="font-semibold uppercase">
            {language === "en" ? "EN" : "PT"}
          </span>
          {" · "}
          {t("chat.enterToSend")}
        </span>
        <span>{t(onTranscribeRecording ? "chat.realVoice" : "chat.demoVoice")}</span>
      </div>
      <div className="mt-1.5 flex flex-wrap items-center justify-between gap-2 px-1 text-xs text-muted-foreground">
        <span>{t("chat.voiceReview")}</span>
        {sampleAnswer && (
          <button
            type="button"
            disabled={disabled}
            onClick={() => setDraft(sampleAnswer)}
            data-testid="sample-answer"
            className="rounded-lg border bg-card px-3 py-1.5 text-[13px] font-medium text-foreground transition-colors hover:bg-accent disabled:opacity-50"
          >
            {t("chat.sampleAnswer")}
          </button>
        )}
      </div>
    </form>
  );
}
