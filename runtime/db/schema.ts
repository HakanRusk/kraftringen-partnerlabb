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

// Förstautgåvan ligger kvar i acquisition_reports. En rättelse är en ny rad.
export const acquisitionRevisions=sqliteTable('acquisition_revisions',{
  reportId:text('report_id').notNull().references(()=>acquisitionReports.id),
  revision:integer('revision').notNull(),
  revisedOn:text('revised_on').notNull(),
  reason:text('reason').notNull(),
  headline:text('headline').notNull(),
  reportJson:text('report_json').notNull()
}, table=>[primaryKey({columns:[table.reportId,table.revision]})]);

// Ett uttryckligen valt internt konto kan bindas till inloggningens sajtspecifika id.
export const acquisitionReader=sqliteTable('acquisition_reader',{
  slot:integer('slot').primaryKey(),
  subject:text('subject').notNull()
});
