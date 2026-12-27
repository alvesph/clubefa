import {BadRequestException,Body,Controller,Get,Header,HttpCode,Module,Param,Post,Query} from '@nestjs/common';
import {DatabaseModule} from '../database.module.js';
import {LegalService} from './service.js';

type Params=Record<string,unknown>;
function locale(params:Params,allowed:string[]=['locale']){
  if(Object.keys(params).some(key=>!allowed.includes(key)))throw new BadRequestException();
  const value=params.locale??'pt-BR';
  if(value!=='pt-BR' && value!=='en-US')throw new BadRequestException();
  return value;
}
function number(value:unknown){
  if(typeof value!=='string' || !/^(0|[1-9]\d{0,8})$/.test(value))throw new BadRequestException();
  return Number(value);
}
@Controller('legal')
class LegalController {
  constructor(private readonly service:LegalService){}
  @Get('documents')
  documents(@Query() q:Params){locale(q,[]);return this.service.documents();}
  @Get('documents/:key/:revision')
  document(@Param('key') key:string,@Param('revision') revision:string,@Query() q:Params){
    if(!['terms','privacy_notice'].includes(key) || number(revision)<1)throw new BadRequestException();
    return this.service.text(key,Number(revision),locale(q));
  }
  @Get('me/status') @Header('Cache-Control','no-store')
  status(@Query() q:Params){locale(q,[]);return this.service.status();}
  @Get('me/history') @Header('Cache-Control','no-store')
  history(@Query() q:Params){return this.service.history(number(q.offset??'0'),locale(q,['locale','offset']));}
  @Get('me/consents') @Header('Cache-Control','no-store')
  preferences(@Query() q:Params){return this.service.preferences(locale(q));}
  @Post('me/consents') @HttpCode(200) @Header('Cache-Control','no-store')
  consent(@Body() body:unknown,@Query() q:Params){locale(q,[]);return this.service.record(body,true);}
  @Post('me/acceptances') @HttpCode(200) @Header('Cache-Control','no-store')
  accept(@Body() body:unknown,@Query() q:Params){locale(q,[]);return this.service.record(body,false);}
}
@Module({imports:[DatabaseModule],controllers:[LegalController],providers:[LegalService],exports:[LegalService]})
export class LegalModule {}
