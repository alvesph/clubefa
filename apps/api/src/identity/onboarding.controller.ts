import {BadRequestException,Body,ConflictException,Controller,Header,HttpCode,Post} from '@nestjs/common';
import {LegalService} from '../legal/service.js';

@Controller('auth/onboarding')
export class OnboardingController {
  constructor(private readonly legal:LegalService){}

  @Post('catalog') @HttpCode(200) @Header('Cache-Control','no-store')
  catalog(@Body() body:Record<string,unknown>){
    if(!body || Object.keys(body).some(k=>k!=='csrf'))throw new BadRequestException();
    return this.legal.protectedOperation(async(db,actor)=>{
      const chosen=await db.query('SELECT 1 FROM identity.fan_choice WHERE account_id=$1',[actor]);
      return {complete:!!chosen.rowCount,clubs:(await db.query('SELECT id,name FROM identity.onboarding_catalog ORDER BY name,id')).rows};
    });
  }

  @Post('choice') @HttpCode(200) @Header('Cache-Control','no-store')
  choice(@Body() body:Record<string,unknown>){
    const id=body?.entryId;
    if(!body || Object.keys(body).some(k=>!['csrf','entryId'].includes(k)) ||
       !(id===null || (typeof id==='string' && /^[a-f0-9]{8}(-[a-f0-9]{4}){3}-[a-f0-9]{12}$/.test(id))))
      throw new BadRequestException();
    return this.legal.protectedOperation(async(db,actor)=>{
      if(id && !(await db.query('SELECT 1 FROM identity.onboarding_catalog WHERE id=$1',[id])).rowCount)
        throw new BadRequestException();
      await db.query('INSERT INTO identity.fan_choice(account_id,entry_id) VALUES($1,$2) ON CONFLICT DO NOTHING',[actor,id]);
      const result=await db.query('SELECT entry_id FROM identity.fan_choice WHERE account_id=$1',[actor]);
      if(result.rows[0]?.entry_id!==id)throw new ConflictException();
      return {complete:true};
    });
  }
}
