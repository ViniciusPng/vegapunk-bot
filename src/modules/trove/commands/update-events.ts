import { SlashCommandBuilder } from 'discord.js';
import type { Command } from '../../../core/types';
import { EventsService } from '../events.service';

export default {
  data: new SlashCommandBuilder()
    .setName('update_events')
    .setDescription('Atualiza os eventos do Trove para o Discord')
    .toJSON(),
  async execute(interaction) {
    await interaction.reply('🔄 Atualizando eventos...');
    try {
      await new EventsService(interaction.client).updateEvents(interaction.guildId!);
      await interaction.editReply('✅ Eventos atualizados com sucesso!');
    } catch (err) {
      console.error(err);
      await interaction.editReply('❌ Ocorreu um erro ao atualizar os eventos.');
    }
  },
} satisfies Command;
