import { getDatabase } from '@netlify/database';
import { drizzle } from 'drizzle-orm/netlify-db';

export function getContactDatabase() {
  return drizzle({ client: getDatabase() });
}
