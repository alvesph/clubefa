export function startTelemetry(): void;
export function stopTelemetry(): Promise<void>;
export function probe(name:'db.ready'|'web.api.ready',check:()=>Promise<boolean>):Promise<boolean>;
export function observe(name:'health.live'|'health.ready'|'unknown',action:(finish?:(ok:boolean)=>void,span?:{traceId:string,spanId:string})=>void):void;
