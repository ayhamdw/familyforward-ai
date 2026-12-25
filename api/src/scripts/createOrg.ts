/**
 * Adds a partner organization and prints its family code and stats key once.
 * Run from api/: npm run create-org -- "Organization name"
 */
import { connectDb, disconnectDb } from "../db/connect";
import { createOrganization } from "../services/partner.service";

async function main(): Promise<void> {
  const name = process.argv.slice(2).join(" ").trim();
  const { MONGODB_URI, DB_NAME } = process.env;
  if (!name || !MONGODB_URI || !DB_NAME) {
    process.stderr.write('Usage: npm run create-org -- "Organization name" (needs MONGODB_URI and DB_NAME in api/.env)\n');
    process.exit(1);
  }
  await connectDb(MONGODB_URI, DB_NAME);
  try {
    const { partnerCode, statsKey } = await createOrganization(name);
    process.stdout.write(`Database: ${DB_NAME}\nFamily code: ${partnerCode}\nStats key (shown only now, send it privately): ${statsKey}\n`);
  } finally {
    await disconnectDb();
  }
}

main().catch((err: unknown) => {
  // Name only: connection errors can contain host details.
  process.stderr.write(`Failed: ${err instanceof Error ? err.name : "unknown error"}\n`);
  process.exit(1);
});
