import { Client, Events, GatewayIntentBits, Interaction, Partials } from 'discord.js';
import { connectMongo } from './db/connection.js';
import { commands } from './commands/index.js';
import { config } from './config.js';
import { scheduleMarketTicks } from './economy/marketEngine.js';
import { scheduleRoleRecompute } from './roles/roleManager.js';
import { TokenModel } from './db/models.js';
import { START_PRICES } from './config.js';

async function bootstrap() {
  await connectMongo();

  for (const [symbol, price] of Object.entries(START_PRICES)) {
    await TokenModel.updateOne({ symbol }, { $setOnInsert: { symbol, name: symbol, price, supply: '1000000' } }, { upsert: true });
  }

  const client = new Client({
    intents: [GatewayIntentBits.Guilds],
    partials: [Partials.GuildMember]
  });

  client.once(Events.ClientReady, async (readyClient) => {
    console.log(`Logged in as ${readyClient.user.tag}`);
    const guild = await readyClient.guilds.fetch(config.GUILD_ID);
    if (guild) {
      scheduleMarketTicks();
      scheduleRoleRecompute(await guild.fetch());
    }
  });

  client.on(Events.InteractionCreate, async (interaction: Interaction) => {
    if (!interaction.isChatInputCommand()) return;

    const command = commands.get(interaction.commandName);
    if (!command) {
      await interaction.reply({ content: 'Unknown command.', ephemeral: true });
      return;
    }

    try {
      await command.execute(interaction);
    } catch (error) {
      console.error(`Error executing command ${interaction.commandName}`, error);
      if (interaction.deferred || interaction.replied) {
        await interaction.editReply({ content: 'An error occurred while executing this command.' });
      } else {
        await interaction.reply({ content: 'An error occurred while executing this command.', ephemeral: true });
      }
    }
  });

  await client.login(config.DISCORD_TOKEN);
}

void bootstrap();
