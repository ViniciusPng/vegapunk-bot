import { Client, Events, GatewayIntentBits, MessageFlags, REST, Routes } from 'discord.js';
import { config } from './config/config';
import { loadAllCommands } from './core/loader';

const commands = await loadAllCommands();

const client = new Client({
  intents: [GatewayIntentBits.Guilds, GatewayIntentBits.GuildVoiceStates],
});

client.once(Events.ClientReady, async (c) => {
  console.log(`🤖 Bot online como ${c.user.tag}`);

  const rest = new REST({ version: '10' }).setToken(config.discord.token);
  await rest.put(Routes.applicationGuildCommands(c.user.id, config.discord.guildId), {
    body: [...commands.values()].map((cmd) => cmd.data),
  });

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

client.login(config.discord.token);
