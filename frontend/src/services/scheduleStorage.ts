
import type { Overrides } from '../domain/schedule';

const STORAGE = 'iton-alpha-0.1-overrides';
const CONFIRMATIONS = 'iton-alpha-0.1-confirmations';

export type Confirmations = Record<string, string>;

function readStorage<T>(key: string, fallback: T): T {
  try {
    const value = localStorage.getItem(key);

    return value ? JSON.parse(value) as T : fallback;
  } catch {
    return fallback;
  }
}

function writeStorage(key: string, value: unknown): boolean {
  try {
    localStorage.setItem(key, JSON.stringify(value));

    return true;
  } catch {
    return false;
  }
}

export function loadOverrides(): Overrides {
  return readStorage<Overrides>(STORAGE, {});
}

export function saveOverrides(overrides: Overrides): boolean {
  return writeStorage(STORAGE, overrides);
}

export function loadConfirmations(): Confirmations {
  return readStorage<Confirmations>(CONFIRMATIONS, {});
}

export function saveConfirmations(
  confirmations: Confirmations
): boolean {
  return writeStorage(CONFIRMATIONS, confirmations);
}
