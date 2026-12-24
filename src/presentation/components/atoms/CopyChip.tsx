'use client';

import { Check, Copy } from 'lucide-react';
import styles from './CopyChip.module.css';

interface CopyChipProps {
  readonly copied: boolean;
  readonly copyLabel: string;
  readonly copiedLabel: string;
  readonly onCopy: () => void;
}

export function CopyChip({ copied, copyLabel, copiedLabel, onCopy }: CopyChipProps) {
  return (
    <button
      type="button"
      onClick={onCopy}
      className={`${styles.chip} ${copied ? styles.copied : ''}`}
      aria-live="polite"
      data-ui-panel="true"
    >
      {copied ? <Check size={14} aria-hidden="true" /> : <Copy size={14} aria-hidden="true" />}
      <span>{copied ? copiedLabel : copyLabel}</span>
    </button>
  );
}
