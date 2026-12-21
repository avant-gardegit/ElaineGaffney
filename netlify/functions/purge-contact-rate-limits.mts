import type { Config } from '@netlify/functions';
import { lte, sql } from 'drizzle-orm';
import { getContactDatabase } from '../../db/index.ts';
import { contactRateLimits } from '../../db/schema.ts';

export default async () => {
  await getContactDatabase().delete(contactRateLimits)
    .where(lte(contactRateLimits.expiresAt, sql`statement_timestamp()`));
};

export const config: Config = { schedule: '@hourly' };
