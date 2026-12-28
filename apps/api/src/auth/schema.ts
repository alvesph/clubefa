import {pgSchema,boolean,text,timestamp,integer,uuid,index} from 'drizzle-orm/pg-core';
import {userAccounts} from '../identity/schema.js';

const schema=pgSchema('auth_session');
const time=(name:string)=>timestamp(name,{withTimezone:true,precision:3});
export const sessions=schema.table('sessions',{
  hash:text('hash').primaryKey(),
  account:uuid('account').notNull().references(()=>userAccounts.id),
  issuer:text('issuer').notNull(), subject:text('subject').notNull(), sid:text('sid').notNull(),
  persistent:boolean('persistent').default(false).notNull(),
  sealed:text('sealed'), issued:time('issued').defaultNow().notNull(),
  touched:time('touched').defaultNow().notNull(), revoked:time('revoked'),
  version:integer('version').notNull().default(0), refreshing:time('refreshing'),
},t=>[index('session_sid').on(t.issuer,t.sid),index('session_user').on(t.issuer,t.subject)]);
export const pending=schema.table('pending',{
  hash:text('hash').primaryKey(),sealed:text('sealed').notNull(),expires:time('expires').notNull(),
});
export const replay=schema.table('replay',{
  hash:text('hash').primaryKey(),expires:time('expires').notNull(),
});
export const limits=schema.table('limits',{
  hash:text('hash').primaryKey(),hits:integer('hits').notNull(),expires:time('expires').notNull(),
});
