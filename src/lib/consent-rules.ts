// Lead consent rules from the supplied scope: consent is unticked by default
// and is always recorded with a version and a date.
export const CONSENT_VERSION = "v1.2";
export const CONSENT_DATE = "2026-10-15";
export const DEFAULT_CONSENT = false;

/** A lead may only be captured after explicit, affirmative consent. */
export function canCaptureLead(consented: boolean): boolean {
  return consented === true;
}

/** Consent given under an older text version must be collected again. */
export function isConsentCurrent(version: string): boolean {
  return version === CONSENT_VERSION;
}
