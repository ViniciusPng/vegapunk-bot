import { GuildMember, MessageFlags, SlashCommandBuilder } from 'discord.js';
import type { Command } from '../core/types';
import { connectTo, playSound } from '../voice/connection';

export default {
  data: new SlashCommandBuilder()
    .setName('entrar')
    .setDescription('Chama o Vegapunk pro seu canal de voz')
    .setDMPermission(false)
    .toJSON(),
  async execute(interaction) {
    const member = interaction.member;
    const channel = member instanceof GuildMember ? member.voice.channel : null;
    if (!interaction.guild || !channel) {
      await interaction.reply({ content: '🎧 Entra num canal de voz primeiro que eu vou atrás.', flags: MessageFlags.Ephemeral });
      return;
    }

    const me = interaction.guild.members.me;
    const perms = me ? channel.permissionsFor(me) : null;
    if (!perms?.has(['Connect', 'Speak'])) {
      await interaction.reply({
        content: `🚫 Não tenho permissão pra entrar e falar em **${channel.name}**.`,
        flags: MessageFlags.Ephemeral,
      });
      return;
    }

    await interaction.deferReply();
    try {
      await connectTo(channel);
    } catch (err) {
      console.error('Falha ao conectar na voz:', err);
      await interaction.editReply('❌ Não consegui conectar no canal de voz. Tenta de novo daqui a pouco.');
      return;
    }

    await interaction.editReply(`🔊 Cheguei em **${channel.name}**!`);
    await playSound(interaction.guild.id, 'entrar.ogg').catch((err) =>
      console.error('Não consegui tocar o som de entrada:', err),
    );
  },
} satisfies Command;
