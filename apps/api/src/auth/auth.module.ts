import {AsyncLocalStorage} from "node:async_hooks";
import {type MiddlewareConsumer,type NestModule,Controller,Get,Module,Post,Req,Res} from '@nestjs/common';
import type {IncomingMessage,ServerResponse} from 'node:http';
import {IdentityModule} from '../identity/identity.module.js';
import {Sessions} from './session.js';
import {origin,random} from './security.js';
import {Provider} from './provider.js';

type Request=IncomingMessage & {body?:Record<string,unknown>};
const sid='__Host-clubefa',flow='__Host-flow',challenge='__Host-challenge';
function cookie(req:Request,name:string){
  const matches=(req.headers.cookie??'').split(';').map(c=>c.trim()).filter(c=>c.startsWith(name+'='));
  const value=matches[0]?.slice(name.length+1);
  return matches.length===1 && value && /^[a-zA-Z0-9_-]{43}$/.test(value)?value:'';
}
function set(res:ServerResponse,name:string,value:string,seconds?:number){
  res.appendHeader('Set-Cookie',name+'='+value+'; Path=/; HttpOnly; Secure; SameSite=Lax'+(seconds===undefined?'':'; Max-Age='+seconds));
}
function send(res:ServerResponse,status:number,data:object={}){
  res.writeHead(status,{'Content-Type':'application/json','Cache-Control':'no-store'});
  res.end(JSON.stringify(data));
}
function redirect(res:ServerResponse,target:string){
  res.writeHead(303,{Location:target,'Cache-Control':'no-store','Referrer-Policy':'no-referrer'});
  res.end();
}

function validMutation(req:Request,sessions:Sessions){
  const token=cookie(req,challenge);
  return !!token && req.headers.origin===origin && req.body?.csrf===sessions.csrf(token);
}

@Controller('auth')
class AuthController {
  constructor(private readonly sessions:Sessions){}
  private valid(req:Request){
    return validMutation(req,this.sessions);
  }
  private limit(req:Request,route:string,n:number){
    const address=req.headers['x-forwarded-for']??req.socket.remoteAddress;
    return this.sessions.limit(route+':'+address,n);
  }
  @Get('session')
  async session(@Req() req:Request,@Res() res:ServerResponse){
    try {
      const key=cookie(req,sid);
      const current=key && await this.sessions.check(key);
      if(key && !current)set(res,sid,'',0);
      const token=cookie(req,challenge)||random();
      set(res,challenge,token,1800);
      send(res,200,{authenticated:!!current,registration:process.env.CF_SYNTHETIC_REGISTRATION==='1',csrf:this.sessions.csrf(token)});
    } catch {send(res,503);}
  }
  @Post('login')
  async login(@Req() req:Request,@Res() res:ServerResponse){
    return this.begin(req,res,false);
  }
  @Post('register')
  async register(@Req() req:Request,@Res() res:ServerResponse){
    if(process.env.CF_SYNTHETIC_REGISTRATION!=='1')return send(res,404);
    return this.begin(req,res,true);
  }
  private async begin(req:Request,res:ServerResponse,register:boolean){
    if(!this.valid(req) || cookie(req,sid))return send(res,403);
    try {
      if(!await this.limit(req,'login',10))return send(res,429);
      const {key,target}=await this.sessions.begin(req.body?.theme==='dark'?'dark':'light',req.body?.locale==='en-US'?'en-US':'pt-BR',register);
      set(res,flow,key,register?900:300);
      redirect(res,target);
    } catch {redirect(res,'/entrar?erro=servico');}
  }
  @Get('callback')
  async callback(@Req() req:Request,@Res() res:ServerResponse){
    const key=cookie(req,flow);
    set(res,flow,'',0);
    try {
      if(!key || !await this.limit(req,'callback',30))return redirect(res,'/entrar?erro=acesso');
      const value=await this.sessions.login(key,new URL(req.url??'',origin).searchParams);
      set(res,sid,value.cookie,value.maxAge);
      set(res,challenge,random(),1800);
      redirect(res,'/entrar');
    } catch (error) {
      const category=error instanceof Error && ['invalid_attempt','bad_callback','identity_not_verified','invalid_tokens','inactive','denied','identity_lookup_failed'].includes(error.message)
        ? error.message : 'exchange_failed';
      process.stderr.write(JSON.stringify({event:'auth_failed',category})+'\n');
      redirect(res,'/entrar?erro=acesso');
    }
  }
  @Post('check')
  async check(@Req() req:Request,@Res() res:ServerResponse){
    if(!this.valid(req))return send(res,403);
    const key=cookie(req,sid);
    try {
      const current=key && await this.sessions.check(key,true);
      if(!current)return send(res,401);
      set(res,sid,key,current.persistent?Number(current.remaining):undefined);
      send(res,200,{authenticated:true});
    } catch {send(res,503);}
  }
  @Post('logout')
  async logout(@Req() req:Request,@Res() res:ServerResponse){
    if(!this.valid(req))return send(res,403);
    try {
      const key=cookie(req,sid);
      if(key)await this.sessions.logout(key);
      for(const name of [sid,challenge,flow])set(res,name,'',0);
      redirect(res,'/signed-out');
    } catch {redirect(res,'/entrar?erro=servico');}
  }
  @Post('backchannel-logout')
  async backchannel(@Req() req:Request,@Res() res:ServerResponse){
    try {
      const token=req.body?.logout_token;
      if(typeof token!=='string')return send(res,400);
      await this.sessions.backchannel(token);
      send(res,200);
    }catch {send(res,400);}
  }
}
@Module({imports:[IdentityModule],controllers:[AuthController],providers:[Sessions,Provider]})
export class AuthModule implements NestModule {
  constructor(private readonly sessions:Sessions){}
  configure(consumer:MiddlewareConsumer){
    consumer.apply((req:Request,res:ServerResponse,next:()=>void)=>{
      const key=cookie(req,sid);
      if(!key)return next();
      actor.run({valid:()=>validMutation(req,this.sessions),resolve:async()=>{
        if(res.destroyed || res.writableEnded)return null;
        return (await this.sessions.check(key))?.account??null;
      }},next);
    }).forRoutes('*path');
  }
}

// Store only a server resolver. Revalidate the opaque cookie on every policy evaluation.
const actor=new AsyncLocalStorage<{resolve:()=>Promise<string|null>;valid:()=>boolean}>();
export async function authenticatedActor():Promise<string|null>{
  return actor.getStore()?.resolve()??null;
}
export function validActorMutation():boolean{
  return actor.getStore()?.valid()??false;
}
