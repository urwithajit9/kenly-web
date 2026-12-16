// Lead consent rules: the opt-in box is unticked by default, and every lead records the
// version of the tenant's consent text it accepted (tenants.consent_text_version).
export const DEFAULT_CONSENT = false;

/** A lead may only be captured after explicit, affirmative consent. */
export function canCaptureLead(consented: boolean): boolean {
  return consented === true;
}

/** Consent given under an older text version is outdated once the tenant changes the text. */
export function isConsentCurrent(leadVersion: string, currentVersion: string): boolean {
  return leadVersion === currentVersion;
}
