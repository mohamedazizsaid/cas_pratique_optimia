export const STORAGE_KEY = 'seuil:v1';
export const STORAGE_VERSION = 5;

export function clearStorage(): void {
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch {
    // navigation privée ou quota dépassé — silencieux
  }
}

export function safeGetItem(key: string): string | null {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}

export function safeSetItem(key: string, value: string): void {
  try {
    localStorage.setItem(key, value);
  } catch {
    // silencieux
  }
}
