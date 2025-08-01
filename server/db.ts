import { Pool, neonConfig } from '@neondatabase/serverless';
import { drizzle } from 'drizzle-orm/neon-serverless';
import ws from "ws";
import * as schema from "@shared/schema";

// Configure WebSocket for Neon
neonConfig.webSocketConstructor = ws;

// Configure for better WebSocket stability
neonConfig.fetchConnectionCache = true;

if (!process.env.DATABASE_URL) {
  throw new Error(
    "DATABASE_URL must be set. Did you forget to provision a database?",
  );
}

// Enhanced pool configuration for better stability
export const pool = new Pool({ 
  connectionString: process.env.DATABASE_URL,
  max: 10,
  min: 0,
  maxUses: 1000,
  maxLifetimeSeconds: 600,
  idleTimeoutMillis: 30000,
  allowExitOnIdle: false
});

export const db = drizzle({ client: pool, schema });