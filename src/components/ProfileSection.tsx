import type { ReactNode } from "react";

/**
 * A profile section: a group of confirmed facts. Work experience is the
 * only section today; Education, Skills, and Projects slot in as more
 * sections of the same shape later.
 */
export function ProfileSection({
  title,
  body,
  children,
}: {
  title: string;
  body: string;
  children: ReactNode;
}) {
  return (
    <section className="rounded-2xl border bg-card p-5 shadow-sm md:p-6">
      <h2 className="text-base font-semibold">{title}</h2>
      <p className="mt-1 max-w-xl text-sm text-muted-foreground">{body}</p>
      <div className="mt-4 flex flex-col gap-4">{children}</div>
    </section>
  );
}

