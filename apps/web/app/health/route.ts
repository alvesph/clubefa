import { buildId } from '@clubefa/contracts';

export function GET() {
  return Response.json({status:'ok',version:'0.1.0'}, {headers:{'X-Build-Id':buildId}});
}
