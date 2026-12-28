import { useCallback, useRef, useState } from "react";

/**
 * Session-scale prototype instrument for Helena's product metrics:
 * the percent of users who generate a first draft, the time to the
 * first version, and the abandonment rate during the process. At
 * session scale that becomes: was a first draft reached, how long it
 * took from session start, and how the Guided Build offers performed
 * (shown, accepted, dismissed) alongside questions answered and PDF
 * downloads. Offers shown counts each distinct gap once, so
 * re-rendering never inflates it.
 */
export interface PrototypeMetrics {
  sessionStart: number;
  /** When the first resume draft existed, or null. */
  firstDraftAt: number | null;
  offersShown: number;
  offersAccepted: number;
  offersDismissed: number;
  questionsAnswered: number;
  pdfDownloads: number;
  markFirstDraft: () => void;
  recordOffersShown: (gapIds: string[]) => void;
  recordOfferAccepted: () => void;
  recordOfferDismissed: () => void;
  recordQuestionAnswered: () => void;
  recordPdfDownloaded: () => void;
}

export function usePrototypeMetrics(): PrototypeMetrics {
  const [sessionStart] = useState(() => Date.now());
  const [firstDraftAt, setFirstDraftAt] = useState<number | null>(null);
  const shownIds = useRef<Set<string>>(new Set());
  const [offersShown, setOffersShown] = useState(0);
  const [offersAccepted, setOffersAccepted] = useState(0);
  const [offersDismissed, setOffersDismissed] = useState(0);
  const [questionsAnswered, setQuestionsAnswered] = useState(0);
  const [pdfDownloads, setPdfDownloads] = useState(0);

  const markFirstDraft = useCallback(() => {
    setFirstDraftAt((prev) => prev ?? Date.now());
  }, []);

  const recordOffersShown = useCallback((gapIds: string[]) => {
    let added = false;
    for (const id of gapIds) {
      if (!shownIds.current.has(id)) {
        shownIds.current.add(id);
        added = true;
      }
    }
    if (added) setOffersShown(shownIds.current.size);
  }, []);

  const recordOfferAccepted = useCallback(
    () => setOffersAccepted((count) => count + 1),
    [],
  );
  const recordOfferDismissed = useCallback(
    () => setOffersDismissed((count) => count + 1),
    [],
  );
  const recordQuestionAnswered = useCallback(
    () => setQuestionsAnswered((count) => count + 1),
    [],
  );
  const recordPdfDownloaded = useCallback(
    () => setPdfDownloads((count) => count + 1),
    [],
  );

  return {
    sessionStart,
    firstDraftAt,
    offersShown,
    offersAccepted,
    offersDismissed,
    questionsAnswered,
    pdfDownloads,
    markFirstDraft,
    recordOffersShown,
    recordOfferAccepted,
    recordOfferDismissed,
    recordQuestionAnswered,
    recordPdfDownloaded,
  };
}
