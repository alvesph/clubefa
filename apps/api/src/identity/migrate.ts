import { fileURLToPath } from 'node:url';
import { Client } from 'pg';
import { drizzle } from 'drizzle-orm/node-postgres';
import { migrate } from 'drizzle-orm/node-postgres/migrator';

async function run() {
  const connectionString = process.env.MIGRATION_DATABASE_URL;
  if (!connectionString || new URL(connectionString).username !== 'clubefa_migrator') {
    throw new Error('migration_role_required');
  }
  const client = new Client({ connectionString, connectionTimeoutMillis: 5000 });
  try {
    await client.connect();
    const role = await client.query(`
      SELECT 1 FROM pg_roles
      WHERE rolname = current_user AND current_user = 'clubefa_migrator'
        AND NOT (rolsuper OR rolbypassrls OR rolcreatedb OR rolcreaterole)
    `);
    if (!role.rowCount) throw new Error('unsafe_migration_role');
    // Serialize journal inspection and application on the same connection.
    await client.query("SELECT pg_advisory_lock(hashtext('clubefa.migrations'))");
    await migrate(drizzle(client), {
      migrationsFolder: fileURLToPath(new URL('../../migrations/', import.meta.url)),
    });
  } finally {
    await client.end();
  }
}

run().then(() => console.log('Migrations concluídas.')).catch(() => {
  console.error('Falha na migration. Confira a configuração, a role e o SQL versionado.');
  process.exitCode = 1;
});
