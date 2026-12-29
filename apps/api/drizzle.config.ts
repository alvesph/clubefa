import { defineConfig } from 'drizzle-kit';

// Offline generation only. Database credentials belong to the explicit runner.
export default defineConfig({
  dialect: 'postgresql',
  schema: ['./src/identity/schema.ts', './src/identity/fan-choice.schema.ts', './src/clubs/schema.ts', './src/auth/schema.ts', './src/legal/schema.ts'],
  out: './migrations',
  schemaFilter: ['identity', 'clubs', 'auth_session', 'legal_privacy'],
  strict: true,
});
