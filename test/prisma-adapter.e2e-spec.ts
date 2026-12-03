import { env } from 'node:process';
import { PrismaClient } from '@topcoder/billing-accounts-api-v6';
import { createPostgresAdapter } from '../src/prisma-adapter';

const databaseUrl = env.TEST_DATABASE_URL;
const databaseTest = databaseUrl ? it : it.skip;

databaseTest(
  'billing ledger transactions resolve raw SQL in the URL schema',
  async () => {
    const url = new URL(databaseUrl!);
    url.searchParams.set('schema', 'information_schema');
    const client = new PrismaClient({
      adapter: createPostgresAdapter(url.href),
    });
    try {
      const rows = await client.$transaction(
        (tx) =>
          tx.$queryRaw`SELECT current_schema()::text AS schema FROM "tables" LIMIT 1`,
      );
      expect(rows).toEqual([{ schema: 'information_schema' }]);
    } finally {
      await client.$disconnect();
    }
  },
);
