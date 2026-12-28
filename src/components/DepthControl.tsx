import { MessagesSquare, Zap } from "lucide-react";
import type { Depth } from "../types";
import { useLanguage } from "../i18n/LanguageContext";

interface DepthControlProps {
  depth: Depth;
  onChange: (depth: Depth) => void;
}

/**
 * User controls the depth: Quick Build (paste what you have, draft
 * first) or Guided Build (the coach interview). The default is Quick;
 * nobody is forced through a mode gate before seeing a draft, and
 * switching never loses confirmed data.
 */
export function DepthControl({ depth, onChange }: DepthControlProps) {
  const { t } = useLanguage();
  const options = [
    {
      value: "quick" as Depth,
      icon: Zap,
      label: t("depth.quick"),
      hint: t("depth.quickHint"),
    },
    {
      value: "guided" as Depth,
      icon: MessagesSquare,
      label: t("depth.guided"),
      hint: t("depth.guidedHint"),
    },
  ];

  return (
    <div className="mb-5">
      <p className="mb-2 text-[11px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">
        {t("depth.label")}
      </p>
      <div
        role="tablist"
        aria-label={t("depth.label")}
        className="flex w-full gap-1 rounded-xl border bg-card p-1 shadow-sm sm:inline-flex sm:w-auto"
      >
        {options.map(({ value, icon: Icon, label, hint }) => {
          const active = depth === value;
          return (
            <button
              key={value}
              type="button"
              role="tab"
              aria-selected={active}
              data-testid={`depth-${value}`}
              onClick={() => onChange(value)}
              className={`flex min-w-0 flex-1 items-center gap-2.5 rounded-lg px-3 py-2.5 text-left transition-colors sm:flex-none sm:px-4 ${
                active
                  ? "bg-primary text-primary-foreground"
                  : "text-foreground hover:bg-accent"
              }`}
            >
              <Icon className="h-4 w-4 shrink-0" aria-hidden />
              <span>
                <span className="block text-sm font-semibold leading-tight">
                  {label}
                </span>
                <span
                  className={`block text-xs leading-tight ${
                    active
                      ? "text-primary-foreground/80"
                      : "text-muted-foreground"
                  }`}
                >
                  {hint}
                </span>
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
