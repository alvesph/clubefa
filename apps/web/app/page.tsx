import { parseHealth } from '@clubefa/contracts';
import { FoundationView } from './view';
export const dynamic='force-dynamic';
async function apiStatus(): Promise<'ok'|'unavailable'> {
  try {
    const base=process.env.API_INTERNAL_URL;
    if(!base) return 'unavailable';
    const res=await fetch(new URL('/api/v1/health/ready',base),{cache:'no-store',signal:AbortSignal.timeout(3000)});
    if(!res.ok)return 'unavailable';
    return parseHealth(await res.json()).status;
  } catch {return 'unavailable';}
}
export default async function Page() {
  return <FoundationView apiStatus={await apiStatus()}/>;
}
