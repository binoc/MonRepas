export function formatDate(value: string): string {
  return new Date(value).toLocaleDateString("fr-FR");
}

export function formatDateTime(value: string): string {
  return new Date(value).toLocaleString("fr-FR");
}

export function dayNumberFromStart(startIso: string | null, target = new Date()): number | null {
  if (!startIso) return null;
  const start = new Date(startIso);
  start.setHours(0, 0, 0, 0);
  const current = new Date(target);
  current.setHours(0, 0, 0, 0);
  const diff = Math.floor((current.getTime() - start.getTime()) / 86400000) + 1;
  return Math.min(Math.max(diff, 1), 21);
}

export function daysSince(value: string | null): number | null {
  if (!value) return null;
  const d = new Date(value);
  d.setHours(0, 0, 0, 0);
  const n = new Date();
  n.setHours(0, 0, 0, 0);
  return Math.floor((n.getTime() - d.getTime()) / 86400000);
}

export function dateInputNow(): string {
  const now = new Date();
  const offset = now.getTimezoneOffset() * 60000;
  return new Date(now.getTime() - offset).toISOString().slice(0, 16);
}
