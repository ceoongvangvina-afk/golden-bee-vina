'use client';

import { Mail, MapPin, Phone } from 'lucide-react';
import { useSceneState } from '@/application/context/SceneStateContext';
import { useClipboardCopy } from '@/application/hooks/useClipboardCopy';
import { COMPANY_PROFILE, FAQ_ITEMS } from '@/domain/data/company.data';
import { getTranslation } from '@/domain/data/translations.data';
import type { LocaleCode } from '@/domain/types/i18n.types';
import { ContactCard } from '../molecules/ContactCard';
import { FaqAccordion } from '../molecules/FaqAccordion';
import styles from './ContactSection.module.css';

interface ContactSectionProps {
  readonly locale: LocaleCode;
}

export function ContactSection({ locale }: ContactSectionProps) {
  const t = getTranslation(locale);
  const { copiedKey, copyText } = useClipboardCopy();
  const { triggerBeaconPing } = useSceneState();

  return (
    <section
      data-chapter="contact"
      className={styles.section}
      aria-labelledby="contact-heading"
    >
      <div className={styles.container}>
        <div id="contact" className={styles.contactBlock} data-ui-panel="true">
          <div
            className={styles.contactHeader}
            data-liquid-glass="true"
            data-liquid-tilt="true"
            data-reveal="pending"
            onClick={triggerBeaconPing}
          >
            <span className={styles.eyebrow}>{t.contact.eyebrow}</span>
            <h2 id="contact-heading" className={styles.heading}>
              {t.contact.title}
            </h2>
            <p className={styles.lead}>{t.contact.lead}</p>
          </div>

          <address className={styles.addressMeta} data-reveal="pending">
            <div className={styles.cardsGrid}>
              <ContactCard
                icon={<Phone size={17} />}
                label={t.contact.hotlineTitle}
                value={COMPANY_PROFILE.phoneDisplay}
                actionLabel={t.contact.hotlineAction}
                href={COMPANY_PROFILE.phoneHref}
                copied={copiedKey === 'phone'}
                copyLabel={t.contact.copyLabel}
                copiedLabel={t.contact.copiedLabel}
                onInteract={triggerBeaconPing}
                onCopy={() => {
                  triggerBeaconPing();
                  void copyText('phone', COMPANY_PROFILE.phoneDisplay);
                }}
              />

              <ContactCard
                icon={<Mail size={17} />}
                label={t.contact.emailTitle}
                value={COMPANY_PROFILE.email}
                actionLabel={t.contact.emailAction}
                href={COMPANY_PROFILE.emailHref}
                copied={copiedKey === 'email'}
                copyLabel={t.contact.copyLabel}
                copiedLabel={t.contact.copiedLabel}
                onInteract={triggerBeaconPing}
                onCopy={() => {
                  triggerBeaconPing();
                  void copyText('email', COMPANY_PROFILE.email);
                }}
              />

              <ContactCard
                icon={<MapPin size={17} />}
                label={t.contact.addressTitle}
                value={COMPANY_PROFILE.address[locale]}
                actionLabel={t.contact.addressAction}
                href={COMPANY_PROFILE.googleMapsUrl}
                external
                copied={copiedKey === 'address'}
                copyLabel={t.contact.copyLabel}
                copiedLabel={t.contact.copiedLabel}
                onInteract={triggerBeaconPing}
                onCopy={() => {
                  triggerBeaconPing();
                  void copyText('address', COMPANY_PROFILE.address[locale]);
                }}
              />
            </div>
          </address>
        </div>

        <div id="faq" className={styles.faqBlock} data-ui-panel="true" data-reveal="pending">
          <h3 className={styles.faqHeading}>{t.faq.title}</h3>
          <FaqAccordion items={FAQ_ITEMS} locale={locale} />
        </div>
      </div>
    </section>
  );
}
