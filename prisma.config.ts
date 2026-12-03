import 'dotenv/config';
import { defineConfig } from 'prisma/config';

// The native Prisma migration engine uses different TLS parameters than pg.
function prismaCliUrl(value: string | undefined) {
  if (!value || !URL.canParse(value)) return value;
  const url = new URL(value);
  const ca = url.searchParams.get('sslrootcert');
  if (url.searchParams.get('sslmode') !== 'verify-full' || !ca) return value;

  url.searchParams.set('sslmode', 'require');
  url.searchParams.set('sslaccept', 'strict');
  url.searchParams.set('sslcert', ca);
  url.searchParams.delete('sslrootcert');
  return url.toString();
}

export default defineConfig({
  schema: 'prisma/schema.prisma',
  migrations: { seed: 'node --experimental-strip-types prisma/seed.ts' },
  datasource: { url: prismaCliUrl(process.env.DATABASE_URL) },
});
