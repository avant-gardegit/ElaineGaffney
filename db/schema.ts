import { index, pgTable, text, timestamp } from 'drizzle-orm/pg-core';

export const contactRateLimits = pgTable('contact_rate_limits', {
  ipHash: text('ip_hash').primaryKey(),
  submissions: timestamp('submissions', { withTimezone: true }).array().notNull(),
  expiresAt: timestamp('expires_at', { withTimezone: true }).notNull(),
}, table => [index('contact_rate_limits_expires_at_idx').on(table.expiresAt)]);
