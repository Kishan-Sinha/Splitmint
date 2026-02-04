import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres"; // We need to install postgres (postgres-js) if we haven't or checking what we installed.
// Wait, I installed 'postgres' (node-postgres) or 'postgres' (postgres.js)?
// I ran `npm install drizzle-orm postgres`. 'postgres' is usually 'postgres.js'.
// 'pg' is node-postgres.
// Let's assume postgres.js for now as it is often recommended with Drizzle.

import * as schema from "./schema";

const connectionString = process.env.DATABASE_URL!;

// Disable prefetch as it is not supported for "Transaction" pool mode
export const client = postgres(connectionString, { prepare: false });
export const db = drizzle(client, { schema });
