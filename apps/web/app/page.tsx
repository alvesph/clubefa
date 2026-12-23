import { probe } from '@clubefa/telemetry';
import { parseHealth } from '@clubefa/contracts';
import { FoundationView } from './view';
export const dynamic='force-dynamic';
async function checkApi(): Promise<boolean> {
  try {
    const base=process.env.API_INTERNAL_URL;
    if(!base) return false;
    const res=await fetch(new URL('/api/v1/health/ready',base),{cache:'no-store',signal:AbortSignal.timeout(3000)});
    if(!res.ok)return false;
    return parseHealth(await res.json()).status === 'ok';
  } catch {return false;}
}
export default async function Page() {
  const ready = await probe('web.api.ready', checkApi);
  return <FoundationView apiStatus={ready ? 'ok' : 'unavailable'}/>;
}
