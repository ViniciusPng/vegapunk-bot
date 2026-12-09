import { Client, Events, GatewayIntentBits, MessageFlags, REST, Routes } from 'discord.js';
import { config } from './config/config';
import { extrairChamado, mapearPalavras, NOME, responderChamado } from './core/chamado';
import { loadAllCommands } from './core/loader';

const commands = await loadAllCommands();
const palavras = mapearPalavras(commands.values());

const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildVoiceStates,
    GatewayIntentBits.GuildMessages,
    // Privilegiada: precisa estar ligada no Developer Portal (Bot > Message Content Intent).
    GatewayIntentBits.MessageContent,
  ],
});

client.once(Events.ClientReady, async (c) => {
  console.log(`🤖 Vega online como ${c.user.tag}`);

  const rest = new REST({ version: '10' }).setToken(config.discord.token);
  await rest.put(Routes.applicationGuildCommands(c.user.id, config.discord.guildId), {
    body: [...commands.values()].map((cmd) => cmd.data),
  });

  // Apelido "Vega" em cada servidor (precisa da permissão Mudar apelido).
  for (const guild of c.guilds.cache.values()) {
    const me = guild.members.me ?? (await guild.members.fetchMe().catch(() => null));
    if (me && me.displayName !== NOME) await me.setNickname(NOME).catch(() => {});
  }

  console.log(`📦 Comandos registrados: ${[...commands.keys()].map((n) => `/${n}`).join(', ')}`);
});

client.on(Events.InteractionCreate, async (interaction) => {
  if (!interaction.isChatInputCommand()) return;
  const command = commands.get(interaction.commandName);
  if (!command) return;
  try {
    await command.execute(interaction);
  } catch (err) {
    console.error(`Erro em /${interaction.commandName}:`, err);
    const msg = { content: '❌ Deu ruim ao executar esse comando.', flags: MessageFlags.Ephemeral } as const;
    if (interaction.replied || interaction.deferred) await interaction.followUp(msg);
    else await interaction.reply(msg);
  }
});

// O Vega só responde no chat quando chamam o nome dele ("Vega, entra").
client.on(Events.MessageCreate, async (message) => {
  if (message.author.bot || !message.inGuild()) return;
  const resto = extrairChamado(message);
  if (resto === null) return;
  try {
    await responderChamado(message, resto, palavras);
  } catch (err) {
    console.error('Erro ao responder chamado:', err);
    await message.reply('❌ Deu ruim aqui, tenta de novo.').catch(() => {});
  }
});

client.login(config.discord.token);
