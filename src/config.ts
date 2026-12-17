import { config as loadEnv } from 'dotenv';
import { z } from 'zod';

loadEnv();

const decimalString = z
  .string()
  .regex(/^-?\d+(?:\.\d+)?$/, 'Must be a decimal string');

const envSchema = z.object({
  DISCORD_TOKEN: z.string().min(1),
  APPLICATION_ID: z.string().min(1),
  MONGODB_URI: z.string().url(),
  GUILD_ID: z.string().min(1),
  CHANNEL_COMMANDS_ID: z.string().min(1),
  CHANNEL_LOGS_ID: z.string().min(1),
  CHANNEL_MARKET_ID: z.string().min(1),
  ROLE_OVERLORD_ID: z.string().min(1),
  ROLE_WHALE_ID: z.string().min(1),
  ROLE_INVESTOR_ID: z.string().min(1),
  ROLE_TRADER_ID: z.string().min(1),
  ROLE_ROOKIE_ID: z.string().min(1),
  ADMIN_USER_IDS: z.string().min(1),
  TICKS_PER_HOUR: z.coerce.number().positive().int(),
  P_WEEK_TARGET_10000X: z.coerce.number().min(0).max(1),
  Q_1000X: z.coerce.number().min(0).max(1),
  Q_100X: z.coerce.number().min(0).max(1),
  Q_10X: z.coerce.number().min(0).max(1),
  USE_WEEKLY_BACKSTOP: z.coerce.boolean(),
  BACKSTOP_TRIGGER_HOURS: z.coerce.number().positive().int(),
  TOKENS: z.string().min(1),
  START_PRICE_BTC: decimalString,
  START_PRICE_ETH: decimalString,
  START_PRICE_XMR: decimalString,
  START_PRICE_PDAI: decimalString,
  START_PRICE_RAIN: decimalString,
  START_PRICE_UPTOBER: decimalString,
  START_PRICE_PREDCoin: decimalString,
  START_PRICE_DANNYDIME: decimalString
});

const parsed = envSchema.safeParse(process.env);

if (!parsed.success) {
  console.error('Failed to parse environment variables', parsed.error.flatten());
  throw new Error('Invalid environment configuration');
}

export type AppConfig = ReturnType<typeof envSchema.parse> & {
  ADMIN_USER_LIST: string[];
  TOKEN_LIST: string[];
};

const baseConfig = parsed.data;

export const config: AppConfig = {
  ...baseConfig,
  ADMIN_USER_LIST: baseConfig.ADMIN_USER_IDS.split(',').map((id) => id.trim()).filter(Boolean),
  TOKEN_LIST: baseConfig.TOKENS.split(',').map((t) => t.trim()).filter(Boolean)
};

export const START_PRICES: Record<string, string> = {
  BTC: config.START_PRICE_BTC,
  ETH: config.START_PRICE_ETH,
  XMR: config.START_PRICE_XMR,
  PDAI: config.START_PRICE_PDAI,
  RAIN: config.START_PRICE_RAIN,
  UPTOBER: config.START_PRICE_UPTOBER,
  PREDCoin: config.START_PRICE_PREDCoin,
  DANNYDIME: config.START_PRICE_DANNYDIME
};

export const WEEKLY_TICKS = 24 * 7 * config.TICKS_PER_HOUR * config.TOKEN_LIST.length;

export const PROB_10000X = 1 - Math.pow(1 - config.P_WEEK_TARGET_10000X, 1 / WEEKLY_TICKS);
