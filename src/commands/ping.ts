import { SlashCommandBuilder } from 'discord.js';
import type { Command } from '../core/types';

export default {
  data: new SlashCommandBuilder().setName('ping').setDescription('Vê se o Vega está vivo').toJSON(),
  async execute(interaction) {
    await interaction.reply(`🏓 Pong! (${interaction.client.ws.ping}ms)`);
  },
  chamado: {
    palavras: ['ping'],
    async run(message) {
      await message.reply(`🏓 Pong! (${message.client.ws.ping}ms)`);
    },
  },
} satisfies Command;
