import { randomUUID } from 'node:crypto';

/** Stable id generator used across tables. UUID v4 keeps things portable. */
export function createId(): string {
  return randomUUID();
}
