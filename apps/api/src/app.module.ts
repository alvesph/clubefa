import {OnboardingController} from './identity/onboarding.controller.js';
import { LegalModule } from './legal/legal.module.js';
import { legalReadiness } from './legal/readiness.js';
import { AuthModule } from './auth/auth.module.js';
import { TenancyModule } from './tenancy/transaction.js';
import { ClubsModule } from './clubs/clubs.module.js';
import { clubsReadiness } from './clubs/readiness.js';
import { identityReadiness } from './identity/readiness.js';
import { probe } from '@clubefa/telemetry';
import { Controller, Get, Header, Injectable, Module, ServiceUnavailableException } from '@nestjs/common';
import { DatabaseModule, RuntimePool } from './database.module.js';
import { IdentityModule } from './identity/identity.module.js';
import { buildId, type Health } from '@clubefa/contracts';
const version = '0.1.0';

@Injectable()
export class DatabaseHealth {
  constructor(private readonly pool: RuntimePool) {}
  async ready(): Promise<boolean> {
    return probe('db.ready', async () => {
      try {
        const result = await this.pool.query(`SELECT (${identityReadiness}) AND (${clubsReadiness}) AND (${legalReadiness}) AS ready`);
        return result.rows[0]?.ready === true;
      } catch { return false; }
    });
  }
}

@Controller('health')
export class HealthController {
  constructor(private readonly db: DatabaseHealth) {}
  @Header('X-Build-Id', buildId)
  @Get('live')
  live(): Health { return {status:'ok', version}; }
  @Header('X-Build-Id', buildId)
  @Get('ready')
  async ready(): Promise<Health> {
    if (!(await this.db.ready())) throw new ServiceUnavailableException({status:'unavailable',version});
    return {status:'ok',version};
  }
}

@Module({imports:[DatabaseModule],controllers:[HealthController],providers:[DatabaseHealth]})
export class FoundationModule {}

@Module({controllers:process.env.CF_SYNTHETIC_REGISTRATION==='1'?[OnboardingController]:[],imports:[FoundationModule, LegalModule, IdentityModule, ClubsModule, TenancyModule, ...(process.env.SESSION_DATABASE_URL ? [AuthModule] : [])]})
export class AppModule {}
