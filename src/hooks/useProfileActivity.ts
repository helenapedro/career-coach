import { useCallback, useState } from "react";
import type { ActivityEntry, FactKey } from "../types";

/**
 * Profile activity list plus the two timestamps behind the stale-resume
 * hint: when the resume was last downloaded and when the confirmed
 * profile last changed.
 */
export function useProfileActivity(nextId: { current: number }) {
  const [activity, setActivity] = useState<ActivityEntry[]>([]);
  const [lastGeneratedAt, setLastGeneratedAt] = useState<number | null>(null);
  const [lastProfileChangeAt, setLastProfileChangeAt] = useState<
    number | null
  >(null);

  const logActivity = useCallback(
    (kind: ActivityEntry["kind"], label: string, fact?: FactKey) => {
      const entry: ActivityEntry = {
        id: nextId.current++,
        kind,
        at: Date.now(),
        label,
        fact,
      };
      setActivity((prev) => [entry, ...prev]);
    },
    [nextId],
  );

  const touchProfile = useCallback(() => {
    setLastProfileChangeAt(Date.now());
  }, []);

  const markResumeGenerated = useCallback(() => {
    setLastGeneratedAt(Date.now());
    logActivity("generated", "");
  }, [logActivity]);

  const resetActivity = useCallback(() => {
    setActivity([]);
    setLastGeneratedAt(null);
    setLastProfileChangeAt(null);
  }, []);

  return {
    activity,
    lastGeneratedAt,
    lastProfileChangeAt,
    logActivity,
    touchProfile,
    markResumeGenerated,
    resetActivity,
  };
}
