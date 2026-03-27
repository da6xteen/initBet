import dotenv from 'dotenv';
import { z } from 'zod';

dotenv.config();

const configSchema = z.object({
  DATABASE_URL: z.string().url(),
  PORT: z.string().transform(Number),
  NODE_ENV: z.enum(['development', 'production', 'test']),
  INITIA_RPC_URL: z.string().url(),
  INITIA_REST_URL: z.string().url(),
  INITIA_CHAIN_ID: z.string(),
  CONTRACT_ADDRESS: z.string().optional().default(''),
  ORACLE_PRIVATE_KEY: z.string().optional().default(''),
  ADMIN_ADDRESS: z.string().optional(),
  MATCH_RESOLVE_INTERVAL_MS: z.string().transform(Number),
  BET_FEE_PERCENT: z.string().transform(Number),
  REDIS_URL: z.string().url().optional().default('redis://localhost:6379'),
});

const envVars = {
  DATABASE_URL: process.env.DATABASE_URL,
  PORT: process.env.PORT,
  NODE_ENV: process.env.NODE_ENV,
  INITIA_RPC_URL: process.env.INITIA_RPC_URL,
  INITIA_REST_URL: process.env.INITIA_REST_URL,
  INITIA_CHAIN_ID: process.env.INITIA_CHAIN_ID,
  CONTRACT_ADDRESS: process.env.CONTRACT_ADDRESS,
  ORACLE_PRIVATE_KEY: process.env.ORACLE_PRIVATE_KEY,
  ADMIN_ADDRESS: process.env.ADMIN_ADDRESS,
  MATCH_RESOLVE_INTERVAL_MS: process.env.MATCH_RESOLVE_INTERVAL_MS,
  BET_FEE_PERCENT: process.env.BET_FEE_PERCENT,
  REDIS_URL: process.env.REDIS_URL,
};

export const config = configSchema.parse(envVars);
