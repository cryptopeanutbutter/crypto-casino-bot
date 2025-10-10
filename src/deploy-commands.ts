import { REST, Routes } from 'discord.js';
import { config } from './config.js';
import { getCommandData } from './commands/index.js';

async function deploy() {
  const rest = new REST({ version: '10' }).setToken(config.DISCORD_TOKEN);
  const commands = getCommandData();

  try {
    console.log(`Registering ${commands.length} application commands.`);
    await rest.put(Routes.applicationGuildCommands(config.APPLICATION_ID, config.GUILD_ID), { body: commands });
    console.log('Successfully registered application commands.');
  } catch (error) {
    console.error('Failed to register commands', error);
  }
}

void deploy();
