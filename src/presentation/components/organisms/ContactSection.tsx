'use client';

import { useCallback, useRef, type MouseEvent, type PointerEvent } from 'react';
import { ArrowUpRight, Mail, MapPin, Phone } from 'lucide-react';
import { useSceneState } from '@/application/context/SceneStateContext';
import { COMPANY_PROFILE } from '@/domain/data/company.data';
import { getTranslation } from '@/domain/data/translations.data';
import type { LocaleCode } from '@/domain/types/i18n.types';
import type { ContactChannelMode, ContactRegionId } from '@/domain/types/scene.types';
import styles from './ContactSection.module.css';

interface ContactSectionProps {
  readonly locale: LocaleCode;
}

const MAX_MAGNETIC_PX = 6;

export function ContactSection({ locale }: ContactSectionProps) {
  const t = getTranslation(locale);
  const {
    activeContactChannel,
    activeContactRegion,
    prefersReducedMotion,
    setActiveContactChannel,
    selectContactRegion,
    triggerBeaconPing,
  } = useSceneState();

  const magRafRef = useRef<number | null>(null);

  const channels: readonly {
    readonly key: Exclude<ContactChannelMode, null>;
    readonly icon: React.ReactNode;
    readonly label: string;
    readonly value: string;
    readonly href: string;
    readonly external: boolean;
  }[] = [
    {
      key: 'hotline',
      icon: <Phone size={18} aria-hidden="true" />,
      label: t.contact.hotlineLabel,
      value: COMPANY_PROFILE.phoneDisplay,
      href: COMPANY_PROFILE.phoneHref,
      external: false,
    },
    {
      key: 'email',
      icon: <Mail size={18} aria-hidden="true" />,
      label: t.contact.emailLabel,
      value: COMPANY_PROFILE.email,
      href: COMPANY_PROFILE.emailHref,
      external: false,
    },
    {
      key: 'office',
      icon: <MapPin size={18} aria-hidden="true" />,
      label: t.contact.officeLabel,
      value: COMPANY_PROFILE.address[locale],
      href: COMPANY_PROFILE.googleMapsUrl,
      external: true,
    },
  ];

  const regions: readonly { readonly id: ContactRegionId; readonly label: string }[] = [
    { id: 'hcm', label: t.contact.regions.hcm },
    { id: 'binh-duong', label: t.contact.regions.binhDuong },
    { id: 'dong-nai', label: t.contact.regions.dongNai },
  ];

  const handleRowPointerMove = useCallback(
    (event: PointerEvent<HTMLAnchorElement>): void => {
      if (prefersReducedMotion || event.pointerType === 'touch') {
        return;
      }
      const el = event.currentTarget;
      const clientX = event.clientX;
      const clientY = event.clientY;

      if (magRafRef.current !== null) {
        window.cancelAnimationFrame(magRafRef.current);
      }

      magRafRef.current = window.requestAnimationFrame(() => {
        magRafRef.current = null;
        const rect = el.getBoundingClientRect();
        if (rect.width <= 0 || rect.height <= 0) {
          return;
        }
        const normX = Math.max(0, Math.min(1, (clientX - rect.left) / rect.width));
        const normY = Math.max(0, Math.min(1, (clientY - rect.top) / rect.height));
        const pullX = (normX - 0.5) * 2 * MAX_MAGNETIC_PX;
        const pullY = (normY - 0.5) * 2 * MAX_MAGNETIC_PX;

        el.style.setProperty('--spot-x', `${(normX * 100).toFixed(1)}%`);
        el.style.setProperty('--spot-y', `${(normY * 100).toFixed(1)}%`);
        el.style.setProperty('--mag-x', `${pullX.toFixed(1)}px`);
        el.style.setProperty('--mag-y', `${pullY.toFixed(1)}px`);
      });
    },
    [prefersReducedMotion]
  );

  const handleRowPointerLeave = useCallback(
    (event: PointerEvent<HTMLAnchorElement>): void => {
      if (magRafRef.current !== null) {
        window.cancelAnimationFrame(magRafRef.current);
        magRafRef.current = null;
      }
      const el = event.currentTarget;
      el.style.setProperty('--mag-x', '0px');
      el.style.setProperty('--mag-y', '0px');
      setActiveContactChannel(null);
    },
    [setActiveContactChannel]
  );

  // Safe DOM ripple wave at exact click coordinates (zero innerHTML).
  const spawnChannelRipple = useCallback(
    (event: MouseEvent<HTMLAnchorElement>): void => {
      triggerBeaconPing();
      if (prefersReducedMotion) {
        return;
      }
      const el = event.currentTarget;
      const rect = el.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) {
        return;
      }
      const wave = document.createElement('span');
      wave.className = 'liquid-ripple-wave';
      wave.setAttribute('aria-hidden', 'true');
      wave.style.left = `${(event.clientX - rect.left).toFixed(1)}px`;
      wave.style.top = `${(event.clientY - rect.top).toFixed(1)}px`;
      el.appendChild(wave);
      const cleanup = (): void => {
        wave.remove();
      };
      wave.addEventListener('animationend', cleanup, { once: true });
      window.setTimeout(cleanup, 650);
    },
    [prefersReducedMotion, triggerBeaconPing]
  );

  return (
    <section
      id="contact"
      data-chapter="contact"
      className={styles.section}
      aria-labelledby="contact-heading"
    >
      <div className={styles.container}>
        <div
          className={styles.hubCard}
          data-ui-panel="true"
          data-liquid-glass="true"
          data-liquid-tilt="true"
          data-reveal="pending"
        >
          <div className={styles.hubHeader}>
            <span className={styles.eyebrow}>{t.contact.eyebrow}</span>
            <h2 id="contact-heading" className={styles.heading}>
              {t.contact.title}
            </h2>
            <p className={styles.lead}>{t.contact.lead}</p>
          </div>

          <div
            className={styles.regionRow}
            role="group"
            aria-label={t.contact.regionGroupLabel}
          >
            {regions.map((reg) => {
              const isSelected = activeContactRegion === reg.id;
              return (
                <button
                  key={reg.id}
                  type="button"
                  aria-pressed={isSelected}
                  data-region-btn={reg.id}
                  className={`${styles.regionPill} ${isSelected ? styles.regionPillActive : ''}`}
                  onClick={() => selectContactRegion(reg.id)}
                >
                  <span className={styles.regionDot} aria-hidden="true" />
                  <span>{reg.label}</span>
                </button>
              );
            })}
          </div>

          <address
            className={`${styles.addressList} ${
              activeContactChannel !== null ? styles.addressListFocused : ''
            }`}
          >
            {channels.map((item) => {
              const isHovered = activeContactChannel === item.key;
              return (
                <a
                  key={item.key}
                  href={item.href}
                  target={item.external ? '_blank' : undefined}
                  rel={item.external ? 'noopener noreferrer' : undefined}
                  data-contact-channel={item.key}
                  data-active={isHovered ? 'true' : 'false'}
                  className={styles.channelRow}
                  onPointerEnter={() => {
                    setActiveContactChannel(item.key);
                    triggerBeaconPing();
                  }}
                  onPointerMove={handleRowPointerMove}
                  onPointerLeave={handleRowPointerLeave}
                  onFocus={() => {
                    setActiveContactChannel(item.key);
                    triggerBeaconPing();
                  }}
                  onBlur={() => setActiveContactChannel(null)}
                  onClick={spawnChannelRipple}
                >
                  <span className={styles.iconCircle}>{item.icon}</span>
                  <span className={styles.channelCopy}>
                    <span className={styles.channelLabel}>{item.label}</span>
                    <span className={styles.channelValue}>{item.value}</span>
                  </span>
                  <ArrowUpRight size={17} className={styles.arrow} aria-hidden="true" />
                </a>
              );
            })}
          </address>
        </div>
      </div>
    </section>
  );
}
