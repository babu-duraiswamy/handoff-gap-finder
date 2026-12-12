import { redirect } from 'next/navigation';

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export const isUuid = (v: string) => UUID.test(v);

/** Trimmed text field from a form, or '' when missing. */
export function str(fd: FormData, key: string): string {
  const v = fd.get(key);
  return typeof v === 'string' ? v.trim() : '';
}

/** Valid UUIDs from a multi-select field, without duplicates. */
export function uuids(fd: FormData, key: string): string[] {
  return [...new Set(fd.getAll(key).map(String).filter(isUuid))];
}

/** Non-empty lines of a textarea. */
export function lines(text: string | null | undefined): string[] {
  return (text ?? '').split('\n').map((l) => l.trim()).filter(Boolean);
}

export function initials(name: string): string {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0]!.toUpperCase())
    .join('');
}

/** Send the user back to a page with an error message shown on it. */
export function back(path: string, message: string): never {
  redirect(`${path}?error=${encodeURIComponent(message)}`);
}
