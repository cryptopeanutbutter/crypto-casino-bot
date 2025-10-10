import { Guild } from 'discord.js';
import cron from 'node-cron';
import Decimal from 'decimal.js';
import { config } from '../config.js';
import { UserModel } from '../db/models.js';
import { computePortfolioValue, parseHoldings } from '../economy/wallet.js';
import { TokenModel } from '../db/models.js';
import { toDecimal } from '../utils/decimal.js';

interface TierDefinition {
  id: string;
  rank: number;
  predicate: (portfolioValue: Decimal, index: number) => boolean;
}

export async function recomputeRoles(guild: Guild): Promise<void> {
  const tokens = await TokenModel.find();
  const priceMap: Record<string, Decimal> = {};
  for (const token of tokens) {
    priceMap[token.symbol] = toDecimal(token.price);
  }

  const users = await UserModel.find({ guildId: guild.id });
  const portfolios = users
    .map((user) => {
      const balance = toDecimal(user.balance);
      const holdings = parseHoldings(user.holdings as Map<string, string>);
      const value = computePortfolioValue(balance, holdings, priceMap);
      return { user, value };
    })
    .sort((a, b) => b.value.comparedTo(a.value));

  const traderThreshold = new Decimal(config.START_PRICE_BTC).mul(2);

  const tierDefs: TierDefinition[] = [
    { id: config.ROLE_OVERLORD_ID, rank: 0, predicate: (_value, index) => index === 0 },
    { id: config.ROLE_WHALE_ID, rank: 1, predicate: (_value, index) => index < 5 },
    { id: config.ROLE_INVESTOR_ID, rank: 2, predicate: (_value, index) => index < 25 },
    { id: config.ROLE_TRADER_ID, rank: 3, predicate: (value) => value.greaterThanOrEqualTo(traderThreshold) }
  ];

  const rookieRole = config.ROLE_ROOKIE_ID;

  for (const [index, entry] of portfolios.entries()) {
    const member = await guild.members.fetch(entry.user.userId).catch(() => null);
    if (!member) {
      continue;
    }
    const tiers = tierDefs.filter((tier) => tier.predicate(entry.value, index));
    const tierToApply = tiers.length > 0 ? tiers.sort((a, b) => a.rank - b.rank)[0] : null;
    const desiredRoleIds = new Set<string>();
    if (tierToApply) {
      desiredRoleIds.add(tierToApply.id);
    }
    if (desiredRoleIds.size === 0) {
      desiredRoleIds.add(rookieRole);
    }

    const rolesToRemove = [config.ROLE_OVERLORD_ID, config.ROLE_WHALE_ID, config.ROLE_INVESTOR_ID, config.ROLE_TRADER_ID, rookieRole].filter(
      (roleId) => member.roles.cache.has(roleId) && !desiredRoleIds.has(roleId)
    );
    const rolesToAdd = [...desiredRoleIds].filter((roleId) => !member.roles.cache.has(roleId));

    if (rolesToRemove.length > 0) {
      await member.roles.remove(rolesToRemove);
    }
    if (rolesToAdd.length > 0) {
      await member.roles.add(rolesToAdd);
    }

    entry.user.roleTier = tierToApply ? (['OVERLORD', 'WHALE', 'INVESTOR', 'TRADER'][tierToApply.rank] as any) : 'ROOKIE';
    entry.user.save().catch(() => undefined);
  }
}

export function scheduleRoleRecompute(guild: Guild): void {
  cron.schedule('0 */6 * * *', () => {
    void recomputeRoles(guild);
  });
}
