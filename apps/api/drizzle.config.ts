import { defineConfig } from 'drizzle-kit';

// Offline generation only. Database credentials belong to the explicit runner.
export default defineConfig({
  dialect: 'postgresql',
  schema: ['./src/identity/schema.ts', './src/clubs/schema.ts'],
  out: './migrations',
  schemaFilter: ['identity', 'clubs'],
  strict: true,
});
