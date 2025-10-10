import { SlashCommandBuilder, EmbedBuilder } from 'discord.js';
import Decimal from 'decimal.js';
import { getOrCreateWallet } from '../economy/wallet.js';
import { toDecimal, formatDecimal } from '../utils/decimal.js';
import { UserModel } from '../db/models.js';

const command = new SlashCommandBuilder()
  .setName('coinflip')
  .setDescription('Flip a coin in the casino!')
  .addNumberOption((option) => option.setName('amount').setDescription('Amount to wager').setRequired(true));

export default {
  data: command,
  async execute(interaction) {
    const amount = interaction.options.getNumber('amount', true);
    if (amount <= 0) {
      await interaction.reply({ content: 'Amount must be positive.', ephemeral: true });
      return;
    }

    await interaction.deferReply();

    const wallet = await getOrCreateWallet(interaction.guildId!, interaction.user.id);
    const balance = toDecimal(wallet.balance);
    const wager = new Decimal(amount);

    if (balance.lessThan(wager)) {
      await interaction.editReply({ content: 'Insufficient balance for this wager.' });
      return;
    }

    const result = Math.random() < 0.5 ? 'Heads' : 'Tails';
    const win = Math.random() < 0.5;

    const embed = new EmbedBuilder()
      .setTitle('🪙 Coinflip')
      .setDescription('Fictional gambling only — play responsibly!')
      .addFields({ name: 'Result', value: result, inline: true });

    if (win) {
      const newBalance = balance.add(wager);
      wallet.balance = newBalance.toString();
      await wallet.save();
      embed.addFields({ name: 'Outcome', value: `You won ${formatDecimal(wager, 2)} credits!` }).setColor(0x6ede8a);
    } else {
      const newBalance = balance.sub(wager);
      wallet.balance = newBalance.toString();
      await wallet.save();
      embed.addFields({ name: 'Outcome', value: `House wins. Lost ${formatDecimal(wager, 2)} credits.` }).setColor(0xff6f69);
    }

    await interaction.editReply({ embeds: [embed] });
  }
};
