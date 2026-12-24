import {sqliteTable,text,integer,primaryKey} from 'drizzle-orm/sqlite-core';
export const approvals=sqliteTable('approvals',{
  id:text('id').primaryKey(),token:text('token').notNull().unique(),payload:text('payload').notNull(),
  expiresAt:integer('expires_at').notNull(),orderSigned:text('order_signed'),poaSigned:text('poa_signed')
});

export const marketReports=sqliteTable('market_reports',{
  periodStart:text('period_start').notNull(),
  revision:integer('revision').notNull(),
  publishedOn:text('published_on').notNull(),
  publicJson:text('public_json').notNull(),
  privateJson:text('private_json')
}, table=>[primaryKey({columns:[table.periodStart,table.revision]})]);

export const acquisitionReports=sqliteTable('acquisition_reports',{
  id:text('id').primaryKey(),
  publishedOn:text('published_on').notNull(),
  headline:text('headline').notNull(),
  reportJson:text('report_json').notNull()
});
