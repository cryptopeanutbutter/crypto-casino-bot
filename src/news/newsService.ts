import { EmbedBuilder } from 'discord.js';
import { NewsEventModel } from '../db/models.js';
import { toDecimal } from '../utils/decimal.js';

export interface CreateNewsInput {
  symbol: string;
  headline: string;
  sentiment: 'bull' | 'bear' | 'chaos';
  reliability: number;
  scheduledFor: Date;
  effectPct: number;
  canSeedTail?: boolean;
}

export async function createNewsEvent(input: CreateNewsInput) {
  return NewsEventModel.create({
    ...input,
    canSeedTail: input.canSeedTail ?? false
  });
}

export async function getUpcomingNews(page = 0, pageSize = 5) {
  const events = await NewsEventModel.find({ applied: false })
    .sort({ scheduledFor: 1 })
    .skip(page * pageSize)
    .limit(pageSize);
  const total = await NewsEventModel.countDocuments({ applied: false });
  return { events, total };
}

export function buildNewsEmbed(events: typeof NewsEventModel.prototype[], page: number, pageSize: number) {
  const embed = new EmbedBuilder()
    .setTitle('📈 Upcoming Market News')
    .setColor(0x00ffb7)
    .setFooter({ text: `Page ${page + 1}` });

  if (events.length === 0) {
    embed.setDescription('No scheduled news. Check back soon!');
    return embed;
  }

  for (const event of events) {
    const effect = toDecimal(event.effectPct).mul(100).toFixed(2);
    embed.addFields({
      name: `${event.symbol} — ${event.headline}`,
      value: `Sentiment: ${event.sentiment.toUpperCase()}\nReliability: ${'★'.repeat(event.reliability)}\nEffect: ${effect}%\nApplies: <t:${Math.floor(event.scheduledFor.getTime() / 1000)}:f>`
    });
  }
  embed.setFooter({
    text: `Page ${page + 1} • Showing ${events.length} of ${pageSize} events`
  });

  return embed;
}
