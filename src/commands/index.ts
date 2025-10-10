import { Collection } from 'discord.js';
import type { SlashCommand } from './types.js';
import walletCommand from './wallet.js';
import coinflipCommand from './coinflip.js';
import leaderboardCommand from './leaderboard.js';
import newsCommand from './news.js';

export const commands = new Collection<string, SlashCommand>();

const commandList: SlashCommand[] = [walletCommand, coinflipCommand, leaderboardCommand, newsCommand];

for (const command of commandList) {
  commands.set(command.data.name, command);
}

export function getCommandData() {
  return commandList.map((command) => command.data.toJSON());
}
