'use client';

import { ArrowUpRight, Mail, MapPin, Phone } from 'lucide-react';
import { useSceneState } from '@/application/context/SceneStateContext';
import { COMPANY_PROFILE } from '@/domain/data/company.data';
import { getTranslation } from '@/domain/data/translations.data';
import type { LocaleCode } from '@/domain/types/i18n.types';
import styles from './ContactSection.module.css';

interface ContactSectionProps {
  readonly locale: LocaleCode;
}

export function ContactSection({ locale }: ContactSectionProps) {
  const t = getTranslation(locale);
  const { triggerBeaconPing } = useSceneState();

  const channels = [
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
  ] as const;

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
          onMouseEnter={triggerBeaconPing}
        >
          <div className={styles.hubHeader}>
            <span className={styles.eyebrow}>{t.contact.eyebrow}</span>
            <h2 id="contact-heading" className={styles.heading}>
              {t.contact.title}
            </h2>
            <p className={styles.lead}>{t.contact.lead}</p>
          </div>

          <address className={styles.addressList}>
            {channels.map((item) => (
              <a
                key={item.key}
                href={item.href}
                target={item.external ? '_blank' : undefined}
                rel={item.external ? 'noopener noreferrer' : undefined}
                className={styles.channelRow}
                onMouseEnter={triggerBeaconPing}
                onClick={triggerBeaconPing}
              >
                <span className={styles.iconCircle}>{item.icon}</span>
                <span className={styles.channelCopy}>
                  <span className={styles.channelLabel}>{item.label}</span>
                  <span className={styles.channelValue}>{item.value}</span>
                </span>
                <ArrowUpRight size={17} className={styles.arrow} aria-hidden="true" />
              </a>
            ))}
          </address>
        </div>
      </div>
    </section>
  );
}
