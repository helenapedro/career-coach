import { useEffect, useState } from "react";
import { Minus, Plus, X } from "lucide-react";
import { useLanguage } from "../i18n/LanguageContext";
import { ResumePreview, type ResumePreviewProps } from "./ResumePreview";

const ZOOM_STEPS = [1, 1.25, 1.5, 2];

interface PreviewModalProps {
  preview: ResumePreviewProps;
  onClose: () => void;
}

/**
 * Expanded resume preview: the same sheet at readable size, with
 * zoom steps. The side preview beside the chat is a thumbnail; this
 * is where the candidate actually reads the document.
 */
export function PreviewModal({ preview, onClose }: PreviewModalProps) {
  const { t } = useLanguage();
  const [zoomIndex, setZoomIndex] = useState(0);
  const zoom = ZOOM_STEPS[zoomIndex];

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={t("preview.expand")}
      data-testid="preview-modal"
      className="fixed inset-0 z-50 flex flex-col bg-slate-900/60 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="flex items-center justify-end gap-2 px-4 py-3"
        onClick={(event) => event.stopPropagation()}
      >
        <button
          type="button"
          data-testid="preview-zoom-out"
          aria-label={t("preview.zoomOut")}
          title={t("preview.zoomOut")}
          disabled={zoomIndex === 0}
          onClick={() => setZoomIndex((index) => Math.max(0, index - 1))}
          className="rounded-lg bg-white p-2.5 text-slate-800 shadow transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-40"
        >
          <Minus className="h-5 w-5" aria-hidden />
        </button>
        <span
          data-testid="preview-zoom-level"
          className="min-w-14 text-center text-sm font-semibold text-white"
        >
          {Math.round(zoom * 100)}%
        </span>
        <button
          type="button"
          data-testid="preview-zoom-in"
          aria-label={t("preview.zoomIn")}
          title={t("preview.zoomIn")}
          disabled={zoomIndex === ZOOM_STEPS.length - 1}
          onClick={() =>
            setZoomIndex((index) =>
              Math.min(ZOOM_STEPS.length - 1, index + 1),
            )
          }
          className="rounded-lg bg-white p-2.5 text-slate-800 shadow transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-40"
        >
          <Plus className="h-5 w-5" aria-hidden />
        </button>
        <button
          type="button"
          data-testid="preview-close"
          aria-label={t("preview.close")}
          title={t("preview.close")}
          onClick={onClose}
          className="rounded-lg bg-white p-2.5 text-slate-800 shadow transition-opacity hover:opacity-90"
        >
          <X className="h-5 w-5" aria-hidden />
        </button>
      </div>
      <div
        className="min-h-0 flex-1 overflow-auto px-4 pb-8"
        onClick={(event) => event.stopPropagation()}
      >
        <div
          className="mx-auto"
          style={{ width: `min(100%, ${760 * zoom}px)` }}
        >
          <ResumePreview
            {...preview}
            baseSize={14 * zoom}
            maxWidth={760 * zoom}
          />
        </div>
      </div>
    </div>
  );
}
