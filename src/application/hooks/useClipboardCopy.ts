'use client';

import { useCallback, useEffect, useRef, useState } from 'react';

interface UseClipboardCopyResult {
  readonly copiedKey: string | null;
  readonly copyText: (key: string, value: string) => Promise<void>;
}

const COPY_FEEDBACK_DURATION_MS = 2200;

export function useClipboardCopy(): UseClipboardCopyResult {
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
      }
    };
  }, []);

  const copyText = useCallback(async (key: string, value: string): Promise<void> => {
    if (typeof navigator === 'undefined' || !navigator.clipboard?.writeText) {
      return;
    }

    try {
      await navigator.clipboard.writeText(value);
      setCopiedKey(key);

      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
      }

      timerRef.current = window.setTimeout(() => {
        setCopiedKey(null);
        timerRef.current = null;
      }, COPY_FEEDBACK_DURATION_MS);
    } catch {
      // Clipboard API may be denied by browser permissions; fail cleanly without blocking UI.
      setCopiedKey(null);
    }
  }, []);

  return { copiedKey, copyText };
}
