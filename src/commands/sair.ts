import { MessageFlags, SlashCommandBuilder } from 'discord.js';
import type { Command } from '../core/types';
import { disconnect } from '../voice/connection';

export default {
  data: new SlashCommandBuilder()
    .setName('sair')
    .setDescription('Tira o Vegapunk do canal de voz')
    .setDMPermission(false)
    .toJSON(),
  async execute(interaction) {
    if (!interaction.guildId || !disconnect(interaction.guildId)) {
      await interaction.reply({ content: '🤷 Não estou em nenhum canal de voz.', flags: MessageFlags.Ephemeral });
      return;
    }
    await interaction.reply('👋 Falou, galera!');
  },
} satisfies Command;
