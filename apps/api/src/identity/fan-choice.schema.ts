import {pgSchema,uuid} from 'drizzle-orm/pg-core';
import {registry} from '../clubs/schema.js';
import {userAccounts} from './schema.js';

export const fanChoice=pgSchema('identity').table('fan_choice',{
  accountId:uuid('account_id').primaryKey().references(()=>userAccounts.id),
  entryId:uuid('entry_id').references(()=>registry.id),
}).enableRLS();
