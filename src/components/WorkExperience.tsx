import { useEffect, useRef, useState, type KeyboardEvent } from "react";
import { ChevronLeft, ChevronRight, Rows3 } from "lucide-react";
import type { ConfirmedExperience, FactKey } from "../types";
import { useLanguage } from "../i18n/LanguageContext";
import { ExperienceGroup, type ExperienceHandle } from "./ExperienceGroup";
import { UnsavedEditDialog } from "./UnsavedEditDialog";

interface WorkExperienceProps {
  experiences: ConfirmedExperience[];
  onUpdateFact: (id: number, fact: FactKey, value: string) => void;
  onDelete: (id: number) => void;
}

/** A move waiting for the user to decide about unsaved edits. */
interface PendingMove {
  /** Jobs whose unsaved edit the move would hide. */
  dirtyIds: number[];
  run: () => void;
}

/**
 * Confirmed jobs, one at a time, with tabs to switch between them.
 *
 * Every job stays mounted and the others are only hidden, so printing
 * shows them all and "Show all" keeps open edits.
 */
export function WorkExperience({
  experiences,
  onUpdateFact,
  onDelete,
}: WorkExperienceProps) {
  const { t } = useLanguage();
  const [selected, setSelected] = useState<{ id: number | null; index: number }>(
    { id: null, index: 0 },
  );
  const [showAll, setShowAll] = useState(false);
  const [pending, setPending] = useState<PendingMove | null>(null);
  const [announcement, setAnnouncement] = useState("");
  const cards = useRef(new Map<number, ExperienceHandle>());
  const tabs = useRef(new Map<number, HTMLButtonElement>());
  const panels = useRef(new Map<number, HTMLDivElement>());
  const toggle = useRef<HTMLButtonElement>(null);
  const empty = useRef<HTMLParagraphElement>(null);
  const deleting = useRef<{ id: number; index: number } | null>(null);

  const total = experiences.length;
  // Followed by id, so edits and refreshes never change the job shown.
  // When that job is gone, the one now in its place is shown instead.
  const found = experiences.findIndex((e) => e.id === selected.id);
  const index = found >= 0 ? found : Math.max(0, Math.min(selected.index, total - 1));
  const activeId = experiences[index]?.id ?? null;
  const several = total > 1;
  const tabbed = several && !showAll;

  const labelAt = (position: number) =>
    [experiences[position].jobTitle, experiences[position].employer]
      .filter(Boolean)
      .join(", ") || t("work.untitled", { position: String(position + 1) });
  const announce = (position: number) =>
    setAnnouncement(
      t("work.position", {
        label: labelAt(position),
        position: String(position + 1),
        total: String(total),
      }),
    );

  useEffect(() => {
    if (selected.id !== activeId || selected.index !== index)
      setSelected({ id: activeId, index });
  }, [activeId, index, selected]);

  // After a delete, focus and the announcement follow to the next job.
  useEffect(() => {
    const gone = deleting.current;
    if (!gone || experiences.some((e) => e.id === gone.id)) return;
    deleting.current = null;
    const next = Math.min(gone.index, total - 1);
    if (tabbed) announce(next);
    // A slow delete must not pull focus from where the user went since.
    if (document.activeElement && document.activeElement !== document.body) return;
    if (total === 0) empty.current?.focus();
    else if (tabbed) tabs.current.get(experiences[next].id)?.focus();
    else panels.current.get(experiences[next].id)?.focus();
  });

  /** Runs a move at once, or asks first when it would hide an edit. */
  const guard = (
    hiddenIds: number[],
    run: () => void,
    focusAfterDialog: () => void,
  ) => {
    const dirtyIds = hiddenIds.filter((id) => cards.current.get(id)?.isDirty());
    const move = () => {
      for (const id of hiddenIds) cards.current.get(id)?.discard();
      run();
    };
    if (dirtyIds.length > 0)
      setPending({
        dirtyIds,
        run: () => {
          move();
          focusAfterDialog();
        },
      });
    else move();
  };

  const select = (position: number, focusTab: boolean) => {
    const target = experiences[position];
    if (!target || target.id === activeId) return;
    const tab = () => tabs.current.get(target.id);
    guard(
      activeId === null ? [] : [activeId],
      () => {
        setSelected({ id: target.id, index: position });
        announce(position);
        if (focusTab) tab()?.focus();
        tab()?.scrollIntoView?.({ block: "nearest", inline: "nearest" });
      },
      () => tab()?.focus(),
    );
  };

  const onTabKeyDown = (event: KeyboardEvent) => {
    const target = {
      ArrowRight: (index + 1) % total,
      ArrowLeft: (index - 1 + total) % total,
      Home: 0,
      End: total - 1,
    }[event.key];
    if (target === undefined) return;
    event.preventDefault();
    select(target, true);
  };

  const toggleShowAll = () => {
    if (!showAll) {
      setShowAll(true);
      setAnnouncement(t("work.showingAll", { total: String(total) }));
      return;
    }
    // Go back to the job being edited, if there is one.
    const editing = experiences.findIndex((e) => cards.current.get(e.id)?.isDirty());
    const next = cards.current.get(activeId ?? -1)?.isDirty() || editing < 0 ? index : editing;
    guard(
      experiences.filter((_, position) => position !== next).map((e) => e.id),
      () => {
        setShowAll(false);
        setSelected({ id: experiences[next].id, index: next });
        announce(next);
      },
      () => toggle.current?.focus(),
    );
  };

  const keepEditing = (id: number) => {
    setPending(null);
    cards.current.get(id)?.focusField();
  };
  const saveAndMove = (move: PendingMove) => {
    const failed = move.dirtyIds.find((id) => !cards.current.get(id)?.save());
    if (failed !== undefined) return keepEditing(failed);
    setPending(null);
    move.run();
  };

  const arrow = (step: -1 | 1) => {
    const atEnd = index + step < 0 || index + step >= total;
    const Icon = step < 0 ? ChevronLeft : ChevronRight;
    return (
      <button
        type="button"
        aria-label={t(step < 0 ? "work.previous" : "work.next")}
        // Not "disabled", which would drop keyboard focus at the end.
        aria-disabled={atEnd}
        data-testid={step < 0 ? "work-previous" : "work-next"}
        onClick={() => select(index + step, false)}
        className={`flex h-10 w-10 items-center justify-center rounded-lg border transition-colors ${
          atEnd ? "cursor-default opacity-40" : "hover:bg-accent"
        }`}
      >
        <Icon className="h-4 w-4" aria-hidden />
      </button>
    );
  };

  return (
    <>
      {several && (
        <div className="flex flex-col gap-3 print:hidden">
          {tabbed && (
            <div
              role="tablist"
              aria-label={t("work.tabsLabel")}
              onKeyDown={onTabKeyDown}
              className="flex gap-2 overflow-x-auto p-1"
            >
              {experiences.map((experience, position) => {
                const active = position === index;
                const { jobTitle, employer } = experience;
                return (
                  <button
                    key={experience.id}
                    ref={(node) => {
                      if (node) tabs.current.set(experience.id, node);
                      else tabs.current.delete(experience.id);
                    }}
                    type="button"
                    role="tab"
                    id={`work-tab-${experience.id}`}
                    aria-selected={active}
                    aria-controls={`work-panel-${experience.id}`}
                    aria-label={labelAt(position)}
                    title={labelAt(position)}
                    tabIndex={active ? 0 : -1}
                    onClick={() => select(position, true)}
                    className={`min-h-[44px] max-w-[190px] shrink-0 rounded-xl border px-3.5 py-1.5 text-left transition-colors ${
                      active
                        ? "border-primary bg-primary text-primary-foreground"
                        : "bg-card hover:bg-accent"
                    }`}
                  >
                    <span className="block truncate text-[13px] font-semibold">
                      {jobTitle || employer || labelAt(position)}
                    </span>
                    {jobTitle && employer && (
                      <span className="block truncate text-[11px] opacity-80">
                        {employer}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          )}
          <div className="flex items-center gap-2">
            {tabbed && (
              <>
                {arrow(-1)}
                <span
                  aria-hidden
                  data-testid="work-counter"
                  className="min-w-[48px] text-center text-[13px] font-semibold tabular-nums"
                >
                  {index + 1} / {total}
                </span>
                {arrow(1)}
              </>
            )}
            <button
              ref={toggle}
              type="button"
              aria-pressed={showAll}
              data-testid="work-show-all"
              onClick={toggleShowAll}
              className={`ml-auto inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border px-3 py-2 text-[13px] font-medium transition-colors ${
                showAll
                  ? "border-primary bg-primary text-primary-foreground"
                  : "hover:bg-accent"
              }`}
            >
              <Rows3 className="h-3.5 w-3.5" aria-hidden />
              {t("work.showAll")}
            </button>
          </div>
        </div>
      )}
      <p role="status" aria-live="polite" className="sr-only" data-testid="work-status">
        {announcement}
      </p>
      {experiences.map((experience, position) => (
        <div
          key={experience.id}
          ref={(node) => {
            if (node) panels.current.set(experience.id, node);
            else panels.current.delete(experience.id);
          }}
          id={`work-panel-${experience.id}`}
          tabIndex={-1}
          {...(tabbed
            ? { role: "tabpanel", "aria-labelledby": `work-tab-${experience.id}` }
            : { role: "group", "aria-label": labelAt(position) })}
          className={`min-w-0 outline-none ${
            tabbed && position !== index ? "hidden print:block" : ""
          }`}
        >
          <ExperienceGroup
            ref={(handle) => {
              if (handle) cards.current.set(experience.id, handle);
              else cards.current.delete(experience.id);
            }}
            experience={experience}
            onUpdateFact={onUpdateFact}
            onDelete={(id) => {
              deleting.current = { id, index: position };
              onDelete(id);
            }}
          />
        </div>
      ))}
      {total === 0 && (
        <p
          ref={empty}
          tabIndex={-1}
          className="text-sm text-muted-foreground outline-none"
        >
          {t("evidence.empty")}
        </p>
      )}
      {pending && (
        <UnsavedEditDialog
          label={pending.dirtyIds
            .map((id) => experiences.findIndex((e) => e.id === id))
            .filter((position) => position >= 0)
            .map(labelAt)
            .join("; ")}
          onSave={() => saveAndMove(pending)}
          onDiscard={() => {
            setPending(null);
            pending.run();
          }}
          onStay={() => keepEditing(pending.dirtyIds[0])}
        />
      )}
    </>
  );
}
