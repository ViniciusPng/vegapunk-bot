import { GuildMember, MessageFlags, SlashCommandBuilder } from 'discord.js';
import type { Command } from '../core/types';
import { connectTo, playSound } from '../voice/connection';

type Resultado = { ok: boolean; texto: string };

/** Entra no canal de voz de quem chamou. Usado pelo /entrar e pelo "Vega, entra". */
async function entrar(member: GuildMember | null): Promise<Resultado> {
  const channel = member?.voice.channel;
  if (!member || !channel) return { ok: false, texto: '🎧 Entra num canal de voz primeiro que eu vou atrás.' };

  const me = member.guild.members.me;
  if (!me || !channel.permissionsFor(me).has(['Connect', 'Speak'])) {
    return { ok: false, texto: `🚫 Não tenho permissão pra entrar e falar em **${channel.name}**.` };
  }

  try {
    await connectTo(channel);
  } catch (err) {
    console.error('Falha ao conectar na voz:', err);
    return { ok: false, texto: '❌ Não consegui conectar no canal de voz. Tenta de novo daqui a pouco.' };
  }

  playSound(member.guild.id, 'entrar.ogg').catch((err) => console.error('Não consegui tocar o som de entrada:', err));
  return { ok: true, texto: `🔊 Cheguei em **${channel.name}**!` };
}

export default {
  data: new SlashCommandBuilder()
    .setName('entrar')
    .setDescription('Chama o Vega pro seu canal de voz')
    .setDMPermission(false)
    .toJSON(),
  async execute(interaction) {
    const member = interaction.member instanceof GuildMember ? interaction.member : null;
    await interaction.deferReply();
    const { ok, texto } = await entrar(member);
    if (ok) await interaction.editReply(texto);
    else {
      await interaction.deleteReply();
      await interaction.followUp({ content: texto, flags: MessageFlags.Ephemeral });
    }
  },
  chamado: {
    palavras: ['entra', 'entrar', 'vem', 'cola', 'chega'],
    async run(message) {
      const { texto } = await entrar(message.member);
      await message.reply(texto);
    },
  },
} satisfies Command;
