'use client';

import type { ReactNode } from 'react';
import { ExternalLink } from 'lucide-react';
import { CopyChip } from '../atoms/CopyChip';
import styles from './ContactCard.module.css';

interface ContactCardProps {
  readonly icon: ReactNode;
  readonly label: string;
  readonly value: string;
  readonly actionLabel: string;
  readonly href: string;
  readonly external?: boolean;
  readonly copied: boolean;
  readonly copyLabel: string;
  readonly copiedLabel: string;
  readonly onInteract?: () => void;
  readonly onCopy: () => void;
}

export function ContactCard({
  icon,
  label,
  value,
  actionLabel,
  href,
  external = false,
  copied,
  copyLabel,
  copiedLabel,
  onInteract,
  onCopy,
}: ContactCardProps) {
  return (
    <article
      className={`${styles.card} ${copied ? styles.cardCopied : ''}`}
      data-ui-panel="true"
      data-liquid-glass="true"
      data-liquid-tilt="true"
      onMouseEnter={onInteract}
      onClick={onInteract}
    >
      <div className={styles.header}>
        <span className={styles.iconBox} aria-hidden="true">
          {icon}
        </span>
        <span className={styles.label}>{label}</span>
      </div>

      <p className={styles.value}>{value}</p>

      <div className={styles.actions}>
        <a
          href={href}
          className={styles.primaryLink}
          target={external ? '_blank' : undefined}
          rel={external ? 'noopener noreferrer' : undefined}
        >
          <span>{actionLabel}</span>
          {external && <ExternalLink size={14} aria-hidden="true" />}
        </a>
        <CopyChip
          copied={copied}
          copyLabel={copyLabel}
          copiedLabel={copiedLabel}
          onCopy={onCopy}
        />
      </div>
    </article>
  );
}
