import type { LegalConsentState, Locale, LocalizedText } from '../types/paintplan';

const HTML_ESCAPE_MAP: Record<string, string> = {
  '&': '&amp;',
  '<': '&lt;',
  '>': '&gt;',
  '"': '&quot;',
  "'": '&#39;',
};

export function escHtml(value: unknown): string {
  return String(value ?? '').replace(/[&<>"']/g, (ch) => HTML_ESCAPE_MAP[ch] ?? ch);
}

export function pickLocalized(text: LocalizedText | string | undefined, locale: Locale): string {
  if (!text) return '';
  if (typeof text === 'string') return text;
  return text[locale] || text.tr || text.en || '';
}

export function getLocalDateKey(date: Date = new Date()): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function formatClockSeconds(totalSeconds: number): string {
  const safeSeconds = Math.max(0, Math.floor(Number.isFinite(totalSeconds) ? totalSeconds : 0));
  const mins = Math.floor(safeSeconds / 60);
  const secs = safeSeconds % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export function matchesAgeFilter(
  itemAges: readonly string[] | undefined,
  activeAge: string,
): boolean {
  if (!activeAge || activeAge === 'all') return true;
  if (!Array.isArray(itemAges) || itemAges.length === 0) return false;
  return itemAges.includes(activeAge);
}

export function hasRequiredLegalConsents(consents: LegalConsentState): boolean {
  return Boolean(
    consents.termsAccepted && consents.privacyAccepted && consents.youthSafetyAccepted,
  );
}
