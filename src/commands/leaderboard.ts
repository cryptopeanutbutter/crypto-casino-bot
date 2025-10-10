import { SlashCommandBuilder, EmbedBuilder } from 'discord.js';
import Decimal from 'decimal.js';
import { UserModel, TokenModel } from '../db/models.js';
import { computePortfolioValue, parseHoldings } from '../economy/wallet.js';
import { toDecimal, formatDecimal } from '../utils/decimal.js';

const command = new SlashCommandBuilder()
  .setName('leaderboard')
  .setDescription('View the richest players.')
  .addIntegerOption((option) => option.setName('page').setDescription('Page number').setMinValue(1));

export default {
  data: command,
  async execute(interaction) {
    const page = (interaction.options.getInteger('page') ?? 1) - 1;
    const pageSize = 10;

    await interaction.deferReply({ ephemeral: true });

    const tokens = await TokenModel.find();
    const priceMap: Record<string, Decimal> = {} as any;
    for (const token of tokens) {
      priceMap[token.symbol] = toDecimal(token.price);
    }

    const users = await UserModel.find({ guildId: interaction.guildId }).sort({ balance: -1 }).limit(200);
    const ranked = users
      .map((user) => {
        const balance = toDecimal(user.balance);
        const holdings = parseHoldings(user.holdings as Map<string, string>);
        const value = computePortfolioValue(balance, holdings, priceMap);
        return { user, value };
      })
      .sort((a, b) => b.value.comparedTo(a.value));

    const pageItems = ranked.slice(page * pageSize, page * pageSize + pageSize);

    const embed = new EmbedBuilder().setTitle('🏆 Wealth Leaderboard').setColor(0x00bbf9);

    if (pageItems.length === 0) {
      embed.setDescription('No players found for this page.');
    } else {
      embed.setDescription(
        pageItems
          .map((entry, index) => `#${page * pageSize + index + 1} <@${entry.user.userId}> — ${formatDecimal(entry.value, 2)} credits`)
          .join('\n')
      );
    }

    await interaction.editReply({ embeds: [embed] });
  }
};
