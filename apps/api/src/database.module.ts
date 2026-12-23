import { Injectable, Module, type OnModuleDestroy } from '@nestjs/common';
import { Pool } from 'pg';
import { readConfig } from './config.js';

@Injectable()
export class RuntimePool extends Pool implements OnModuleDestroy {
  constructor() {
    const config = readConfig();
    super({
      connectionString: config.databaseUrl,
      max: config.poolMax,
      connectionTimeoutMillis: 1500,
      query_timeout: 1500,
      async onConnect(client) {
        const role = await client.query(`
          SELECT 1 FROM pg_roles WHERE rolname = current_user
            AND current_user = 'clubefa_runtime'
            AND NOT (rolsuper OR rolbypassrls OR rolcreatedb OR rolcreaterole)
            AND NOT has_database_privilege(current_database(), 'CREATE')
            AND NOT has_schema_privilege('public', 'CREATE')
            AND NOT has_database_privilege(current_database(), 'TEMP')
            AND NOT EXISTS (
              SELECT 1 FROM pg_namespace
              WHERE nspname = 'identity' AND has_schema_privilege(oid, 'CREATE')
            )
            AND NOT pg_has_role('clubefa_migrator', 'MEMBER')
        `);
        if (!role.rowCount) throw new Error('unsafe_database_role');
      },
    });
    this.on('error', () => process.stderr.write('{"level":"error","event":"database_pool_error"}\n'));
  }
  async onModuleDestroy() { await this.end(); }
}

@Module({ providers: [RuntimePool], exports: [RuntimePool] })
export class DatabaseModule {}
