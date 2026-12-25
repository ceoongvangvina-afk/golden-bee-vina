import type { LocalizedList, LocalizedText } from './i18n.types';

export type ServiceModuleId =
  | 'industrial-workforce'
  | 'corporate-management'
  | 'candidate-matching'
  | 'employer-coordination';

export type ServiceIconKey = 'factory' | 'briefcase' | 'userCheck' | 'handshake';

export type AboutPillarId = 'about-us' | 'vision' | 'mission' | 'core-values';

export type AboutPillarIconKey = 'building' | 'compass' | 'target' | 'shieldCheck';

export type AboutEmblemLayerKey = 'bee' | 'gear' | 'factory' | null;

export interface AboutDetailItem {
  readonly id: string;
  readonly title: LocalizedText;
  readonly description: LocalizedText;
}

export interface AboutPillar {
  readonly id: AboutPillarId;
  readonly indexCode: string;
  readonly icon: AboutPillarIconKey;
  readonly linkedLayer: AboutEmblemLayerKey;
  readonly label: LocalizedText;
  readonly heading: LocalizedText;
  readonly summary: LocalizedText;
  readonly showLegalFacts?: boolean;
  readonly missionItems?: readonly AboutDetailItem[];
  readonly coreValues?: readonly AboutDetailItem[];
}

export interface ServiceModule {
  readonly id: ServiceModuleId;
  readonly indexCode: string;
  readonly icon: ServiceIconKey;
  readonly title: LocalizedText;
  readonly shortTitle: LocalizedText;
  readonly summary: LocalizedText;
  readonly targetAudience: LocalizedText;
  readonly deliverables: LocalizedList;
}

/**
 * Extensible business line contract following the Open-Closed Principle (OCP).
 * Currently only VSIC 7810 is active on the public landing page; future registered
 * lines can be appended without modifying the 3D stage or UI architecture.
 */
export interface BusinessLineRegistration {
  readonly vsicCode: string;
  readonly isPrimary: boolean;
  readonly isActive: boolean;
  readonly officialName: LocalizedText;
  readonly description: LocalizedText;
  readonly modules: readonly ServiceModule[];
}

export interface ProcessStep {
  readonly id: string;
  readonly stepNumber: string;
  readonly gearIndex: 0 | 1 | 2;
  readonly title: LocalizedText;
  readonly subtitle: LocalizedText;
  readonly description: LocalizedText;
}

export interface FaqItem {
  readonly id: string;
  readonly question: LocalizedText;
  readonly answer: LocalizedText;
}

export interface CompanyProfile {
  readonly shortName: string;
  readonly vietnameseLegalName: string;
  readonly englishLegalName: string;
  readonly chineseLegalName: string;
  readonly legalForm: LocalizedText;
  readonly charterCapitalDisplay: LocalizedText;
  readonly charterCapitalNote: LocalizedText;
  readonly legalRepresentativeName: string;
  readonly legalRepresentativeRole: LocalizedText;
  readonly address: LocalizedText;
  readonly locality: string;
  readonly region: string;
  readonly countryCode: string;
  readonly phoneDisplay: string;
  readonly phoneHref: string;
  readonly phoneE164: string;
  readonly email: string;
  readonly emailHref: string;
  readonly googleMapsUrl: string;
  readonly businessLines: readonly BusinessLineRegistration[];
}
