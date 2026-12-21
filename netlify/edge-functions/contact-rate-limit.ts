import type { Config, Context } from '@netlify/edge-functions';
import { sql } from 'drizzle-orm';
import { getContactDatabase } from '../../db/index.ts';
import { contactRateLimits } from '../../db/schema.ts';

export default async (request: Request, context: Context) => {
  if (new URL(request.url).pathname !== '/') {
    return new Response('Submit contact messages using the contact page.', { status: 405 });
  }

  try {
    if (!context.ip) throw new Error('Client IP unavailable');

    const database = getContactDatabase();
    const recent = sql`array(
      select sent_at from unnest(${contactRateLimits.submissions}) as sent_at
      where sent_at > statement_timestamp() - interval '1 hour'
    )`;
    const slots = await database.insert(contactRateLimits)
      .values({
        ipHash: sql`encode(sha256(convert_to(host(${context.ip}::inet), 'UTF8')), 'hex')`,
        submissions: sql`array[statement_timestamp()]`,
        expiresAt: sql`statement_timestamp() + interval '1 hour'`,
      })
      .onConflictDoUpdate({
        target: contactRateLimits.ipHash,
        set: {
          submissions: sql`${recent} || excluded.submissions`,
          expiresAt: sql`greatest(${contactRateLimits.expiresAt}, excluded.expires_at)`,
        },
        setWhere: sql`cardinality(${recent}) < 3`,
      })
      .returning({ allowed: sql`true` });

    if (slots.length === 0) {
      return new Response('This network has reached the limit of three messages per hour. Please try again later.', {
        status: 429,
        headers: { 'Cache-Control': 'no-store' },
      });
    }
  } catch (error) {
    const cause = error instanceof Error && error.cause instanceof Error ? error.cause : error;
    console.error('Contact rate check failed:', cause instanceof Error ? cause.name : 'Unknown error');
    return new Response('The contact form is temporarily unavailable. Please try again shortly.', {
      status: 503,
      headers: { 'Cache-Control': 'no-store' },
    });
  }
};

export const config: Config = { path: '/*', method: 'POST', onError: 'fail' };
