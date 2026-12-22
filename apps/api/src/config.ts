export type Config = { port: number; databaseUrl: string; poolMax: number };
function integer(value: string, name: string, min: number, max: number) {
  const n = Number(value);
  if (!/^\d+$/.test(value) || !Number.isInteger(n) || n < min || n > max) throw new Error('Invalid '+name);
  return n;
}
export function readConfig(env: NodeJS.ProcessEnv = process.env): Config {
  const databaseUrl = env.DATABASE_URL;
  if (!databaseUrl) throw new Error('DATABASE_URL is required');
  try {
    const url = new URL(databaseUrl);
    if (!['postgres:','postgresql:'].includes(url.protocol) || !url.hostname) throw new Error();
  } catch { throw new Error('Invalid DATABASE_URL'); }
  return { databaseUrl, port: integer(env.API_PORT ?? '3001','API_PORT',1,65535), poolMax: integer(env.DATABASE_POOL_MAX ?? '10','DATABASE_POOL_MAX',1,100) };
}
