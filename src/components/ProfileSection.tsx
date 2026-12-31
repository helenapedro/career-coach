import type { ReactNode } from "react";

/**
 * A profile section: a group of confirmed facts, with how many it
 * holds. A hidden section stays mounted, so unsaved text survives
 * while another section is shown.
 */
export function ProfileSection({
  title,
  body,
  count,
  hidden = false,
  children,
}: {
  title: string;
  body: string;
  count?: number;
  hidden?: boolean;
  children: ReactNode;
}) {
  return (
    <section
      className={`rounded-2xl border bg-card p-5 shadow-sm md:p-6 ${hidden ? "hidden" : ""}`}
    >
      <h2 className="flex items-center gap-2 text-base font-semibold">
        {title}
        {count !== undefined && (
          <span className="rounded-full bg-accent px-2 py-0.5 text-xs font-semibold text-accent-foreground">
            {count}
          </span>
        )}
      </h2>
      <p className="mt-1 max-w-xl text-sm text-muted-foreground">{body}</p>
      <div className="mt-4 flex flex-col gap-4">{children}</div>
    </section>
  );
}
