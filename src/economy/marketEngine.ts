import Decimal from 'decimal.js';
import cron from 'node-cron';
import { PROB_10000X, config } from '../config.js';
import { TokenModel } from '../db/models.js';
import { toDecimal } from '../utils/decimal.js';
import { NewsEventModel } from '../db/models.js';

export interface TailEventProbability {
  multiplier: Decimal;
  chance: number;
}

const tailEvents: TailEventProbability[] = [
  { multiplier: new Decimal(10_000), chance: PROB_10000X },
  { multiplier: new Decimal(1_000), chance: config.Q_1000X },
  { multiplier: new Decimal(100), chance: config.Q_100X },
  { multiplier: new Decimal(10), chance: config.Q_10X }
];

function drawTailEvent(): Decimal | null {
  for (const event of tailEvents) {
    if (Math.random() < event.chance) {
      return event.multiplier;
    }
  }
  return null;
}

function randomLogNormal(mu = 0, sigma = 0.05): number {
  const u1 = Math.random();
  const u2 = Math.random();
  const z0 = Math.sqrt(-2.0 * Math.log(u1)) * Math.cos(2 * Math.PI * u2);
  return Math.exp(mu + sigma * z0);
}

export async function applyMarketTick(now = new Date()): Promise<void> {
  const tokens = await TokenModel.find();
  for (const token of tokens) {
    const currentPrice = toDecimal(token.price);
    const baseDrift = new Decimal(randomLogNormal(0, 0.03));
    let price = currentPrice.mul(baseDrift);

    const newsEffect = await NewsEventModel.findOne({ symbol: token.symbol, scheduledFor: { $lte: now }, applied: false })
      .sort({ scheduledFor: 1 });

    if (newsEffect) {
      price = price.mul(new Decimal(1).add(new Decimal(newsEffect.effectPct)));
      newsEffect.applied = true;
      await newsEffect.save();
    }

    const tail = drawTailEvent();
    if (tail) {
      price = price.mul(tail);
    }

    const minPrice = new Decimal('0.0001');
    if (price.lessThan(minPrice)) {
      price = minPrice;
    }

    token.price = price.toString();
    await token.save();
  }
}

export function scheduleMarketTicks(): void {
  const rule = `*/${Math.max(1, Math.round(60 / config.TICKS_PER_HOUR))} * * * *`;
  cron.schedule(rule, () => {
    void applyMarketTick();
  });
}
