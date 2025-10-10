import Decimal from 'decimal.js';
import { UserModel } from '../db/models.js';
import { toDecimal } from '../utils/decimal.js';

export interface PortfolioSummary {
  balance: Decimal;
  holdings: Record<string, Decimal>;
  portfolioValue: Decimal;
}

export async function getOrCreateWallet(guildId: string, userId: string): Promise<typeof UserModel.prototype> {
  const existing = await UserModel.findOne({ guildId, userId });
  if (existing) {
    return existing;
  }
  return UserModel.create({
    guildId,
    userId,
    balance: '0',
    holdings: {},
    stats: { wins: 0, losses: 0, biggestWin: '0' }
  });
}

export function computePortfolioValue(balance: Decimal, holdings: Record<string, Decimal>, prices: Record<string, Decimal>): Decimal {
  let total = balance;
  for (const [symbol, amount] of Object.entries(holdings)) {
    const price = prices[symbol];
    if (!price) {
      continue;
    }
    total = total.add(amount.mul(price));
  }
  return total;
}

export function parseHoldings(map: Map<string, string> | Record<string, string>): Record<string, Decimal> {
  const holdings: Record<string, Decimal> = {};
  for (const [key, value] of map instanceof Map ? map.entries() : Object.entries(map)) {
    holdings[key] = toDecimal(value);
  }
  return holdings;
}

export function serializeHoldings(holdings: Record<string, Decimal>): Record<string, string> {
  return Object.fromEntries(Object.entries(holdings).map(([symbol, amount]) => [symbol, amount.toString()]));
}
