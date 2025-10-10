import { SlashCommandBuilder, EmbedBuilder } from 'discord.js';
import { getOrCreateWallet, parseHoldings } from '../economy/wallet.js';
import { TokenModel } from '../db/models.js';
import { toDecimal, formatDecimal } from '../utils/decimal.js';

const command = new SlashCommandBuilder().setName('wallet').setDescription('View your casino wallet.');

export default {
  data: command,
  async execute(interaction) {
    await interaction.deferReply({ ephemeral: true });

    const wallet = await getOrCreateWallet(interaction.guildId!, interaction.user.id);
    const tokens = await TokenModel.find();
    const priceMap: Record<string, string> = {};
    for (const token of tokens) {
      priceMap[token.symbol] = token.price;
    }

    const holdings = parseHoldings(wallet.holdings as Map<string, string>);

    let portfolio = toDecimal(wallet.balance);
    const lines: string[] = [];

    for (const [symbol, amount] of Object.entries(holdings)) {
      const price = priceMap[symbol];
      if (!price) continue;
      const value = amount.mul(price);
      portfolio = portfolio.add(value);
      lines.push(`${symbol}: ${amount.toFixed(4)} (${formatDecimal(value, 2)} credits)`);
    }

    const embed = new EmbedBuilder()
      .setTitle(`🎰 ${interaction.user.username}'s Wallet`)
      .setDescription('Fictional funds only — for entertainment!')
      .addFields(
        { name: 'Balance', value: `${formatDecimal(wallet.balance, 2)} credits` },
        { name: 'Portfolio Value', value: `${formatDecimal(portfolio, 2)} credits` },
        { name: 'Holdings', value: lines.join('\n') || 'No tokens yet.' }
      )
      .setColor(0xffd166);

    await interaction.editReply({ embeds: [embed] });
  }
};
