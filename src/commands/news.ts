import { SlashCommandBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle, ComponentType } from 'discord.js';
import { buildNewsEmbed, getUpcomingNews } from '../news/newsService.js';

const command = new SlashCommandBuilder().setName('news').setDescription('View upcoming market-moving headlines.');

export default {
  data: command,
  async execute(interaction) {
    await interaction.deferReply({ ephemeral: true });

    let page = 0;
    const pageSize = 5;
    const { events, total } = await getUpcomingNews(page, pageSize);
    const embed = buildNewsEmbed(events, page, pageSize);

    const buttons = new ActionRowBuilder<ButtonBuilder>().addComponents(
      new ButtonBuilder().setCustomId('news_prev').setLabel('Previous').setStyle(ButtonStyle.Secondary).setDisabled(true),
      new ButtonBuilder().setCustomId('news_next').setLabel('Next').setStyle(ButtonStyle.Secondary).setDisabled(total <= pageSize)
    );

    const message = await interaction.editReply({ embeds: [embed], components: [buttons] });

    const collector = message.createMessageComponentCollector({
      componentType: ComponentType.Button,
      time: 60_000,
      filter: (btn) => btn.user.id === interaction.user.id
    });

    collector.on('collect', async (btn) => {
      if (btn.customId === 'news_prev') {
        page = Math.max(0, page - 1);
      }
      if (btn.customId === 'news_next') {
        page += 1;
      }
      const { events: newEvents, total: newTotal } = await getUpcomingNews(page, pageSize);
      const newEmbed = buildNewsEmbed(newEvents, page, pageSize);
      const row = new ActionRowBuilder<ButtonBuilder>().addComponents(
        new ButtonBuilder().setCustomId('news_prev').setLabel('Previous').setStyle(ButtonStyle.Secondary).setDisabled(page === 0),
        new ButtonBuilder()
          .setCustomId('news_next')
          .setLabel('Next')
          .setStyle(ButtonStyle.Secondary)
          .setDisabled((page + 1) * pageSize >= newTotal)
      );
      await btn.update({ embeds: [newEmbed], components: [row] });
    });

    collector.on('end', async () => {
      const disabledRow = new ActionRowBuilder<ButtonBuilder>().addComponents(
        new ButtonBuilder().setCustomId('news_prev').setLabel('Previous').setStyle(ButtonStyle.Secondary).setDisabled(true),
        new ButtonBuilder().setCustomId('news_next').setLabel('Next').setStyle(ButtonStyle.Secondary).setDisabled(true)
      );
      await interaction.editReply({ components: [disabledRow] });
    });
  }
};
