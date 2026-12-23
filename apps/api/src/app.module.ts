import { probe } from '@clubefa/telemetry';
import { Controller, Get, Header, Injectable, Module, OnModuleDestroy, ServiceUnavailableException } from '@nestjs/common';
import { Pool } from 'pg';
import { readConfig } from './config.js';
import { buildId, type Health } from '@clubefa/contracts';
const version = '0.1.0';

@Injectable()
export class DatabaseHealth implements OnModuleDestroy {
  private readonly config = readConfig();
  private readonly pool = new Pool({ connectionString:this.config.databaseUrl,max:this.config.poolMax,connectionTimeoutMillis:1500,query_timeout:1500 });
  constructor() { this.pool.on('error', () => { process.stderr.write(JSON.stringify({level:'error',event:'database_pool_error'})+'\n'); }); }
  async ready(): Promise<boolean> {
    return probe('db.ready', async () => {
      try { await this.pool.query('SELECT 1'); return true; } catch { return false; }
    });
  }
  async onModuleDestroy() { await this.pool.end(); }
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

@Module({controllers:[HealthController],providers:[DatabaseHealth]})
export class FoundationModule {}

@Module({imports:[FoundationModule]})
export class AppModule {}
