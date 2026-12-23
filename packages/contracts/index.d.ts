export type Health = { status: 'ok' | 'unavailable'; version: string };
export function parseHealth(value: unknown): Health;
export const buildId: string;
