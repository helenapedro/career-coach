import { useLanguage } from "../i18n/LanguageContext";

interface ConfirmDeleteDialogProps {
  title: string;
  body: string;
  /** Defaults to "Delete". */
  confirmLabel?: string;
  onCancel: () => void;
  onConfirm: () => void;
}

/** Deletes cannot be undone, so each one is confirmed here first. */
export function ConfirmDeleteDialog({
  title,
  body,
  confirmLabel,
  onCancel,
  onConfirm,
}: ConfirmDeleteDialogProps) {
  const { t } = useLanguage();
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 px-4"
      role="alertdialog"
      aria-modal="true"
      aria-label={title}
    >
      <div className="w-full max-w-sm rounded-2xl bg-card p-6 shadow-lg">
        <h3 className="text-base font-semibold">{title}</h3>
        <p className="mt-2 break-words text-sm text-muted-foreground">{body}</p>
        <div className="mt-5 flex justify-end gap-2">
          <button
            type="button"
            onClick={onCancel}
            className="rounded-lg border px-4 py-2 text-sm font-medium transition-colors hover:bg-accent"
          >
            {t("profile.cancel")}
          </button>
          <button
            type="button"
            onClick={onConfirm}
            className="rounded-lg bg-destructive px-4 py-2 text-sm font-semibold text-destructive-foreground transition-opacity hover:opacity-90"
          >
            {confirmLabel ?? t("profile.deleteConfirm")}
          </button>
        </div>
      </div>
    </div>
  );
}
