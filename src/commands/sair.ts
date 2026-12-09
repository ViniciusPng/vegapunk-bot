import { MessageFlags, SlashCommandBuilder } from 'discord.js';
import type { Command } from '../core/types';
import { disconnect } from '../voice/connection';

const SAIU = '👋 Falou, galera!';
const NAO_ESTAVA = '🤷 Não estou em nenhum canal de voz.';

export default {
  data: new SlashCommandBuilder()
    .setName('sair')
    .setDescription('Tira o Vega do canal de voz')
    .setDMPermission(false)
    .toJSON(),
  async execute(interaction) {
    if (!interaction.guildId || !disconnect(interaction.guildId)) {
      await interaction.reply({ content: NAO_ESTAVA, flags: MessageFlags.Ephemeral });
      return;
    }
    await interaction.reply(SAIU);
  },
  chamado: {
    palavras: ['sai', 'sair', 'vaza', 'tchau', 'flw'],
    async run(message) {
      await message.reply(disconnect(message.guildId) ? SAIU : NAO_ESTAVA);
    },
  },
} satisfies Command;
