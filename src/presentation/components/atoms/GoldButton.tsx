import type { ReactNode } from 'react';
import styles from './GoldButton.module.css';

type ButtonVariant = 'primary' | 'secondary' | 'ghost';

interface GoldButtonProps {
  readonly variant?: ButtonVariant;
  readonly href?: string;
  readonly external?: boolean;
  readonly onClick?: () => void;
  readonly children: ReactNode;
  readonly ariaPressed?: boolean;
  readonly ariaLabel?: string;
}

export function GoldButton({
  variant = 'primary',
  href,
  external = false,
  onClick,
  children,
  ariaPressed,
  ariaLabel,
}: GoldButtonProps) {
  const className = `${styles.button} ${styles[variant]}`;

  if (href) {
    return (
      <a
        href={href}
        className={className}
        aria-label={ariaLabel}
        target={external ? '_blank' : undefined}
        rel={external ? 'noopener noreferrer' : undefined}
        data-ui-panel="true"
      >
        {children}
      </a>
    );
  }

  return (
    <button
      type="button"
      className={className}
      onClick={onClick}
      aria-pressed={ariaPressed}
      aria-label={ariaLabel}
      data-ui-panel="true"
    >
      {children}
    </button>
  );
}
