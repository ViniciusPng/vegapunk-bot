# vegapunk-bot

Bot de Discord (Bun + TypeScript + discord.js v14).

## Rodando

```bash
bun install
cp .env.example .env   # preencha DISCORD_TOKEN e GUILD_ID
bun run dev            # ou: bun start
```

## Estrutura

```
src/
  index.ts            # cliente do Discord, registra e despacha os comandos
  config/config.ts    # variáveis de ambiente obrigatórias
  core/               # tipos e carregador de comandos/módulos
  commands/           # um arquivo por comando (ex.: ping.ts, entrar.ts, sair.ts)
  voice/              # conexão de voz e player de áudio
assets/sounds/        # sons que o bot toca na call
  modules/<nome>/     # módulos opcionais, com index.ts e commands/ próprios
    trove/            # eventos do Trove (ligue com TROVE_ENABLED=true + FORUM_CHANNEL_ID)
```

## Criando um comando

Crie `src/commands/meu-comando.ts`:

```ts
import { SlashCommandBuilder } from 'discord.js';
import type { Command } from '../core/types';

export default {
  data: new SlashCommandBuilder().setName('oi').setDescription('Diz oi').toJSON(),
  async execute(interaction) {
    await interaction.reply('Oi!');
  },
} satisfies Command;
```

Ele é carregado e registrado sozinho na próxima vez que o bot subir.

## Voz

`/entrar` chama o bot pro canal de voz em que você está (ele toca um som curto ao chegar) e `/sair` tira ele de lá.

- O bot precisa das permissões **Conectar** e **Falar** no canal.
- Tudo de voz roda no Bun sem compilar nada: Opus via `opusscript`, criptografia pelo `crypto` nativo, protocolo DAVE pelo `@snazzah/davey` e ffmpeg vindo do `ffmpeg-static`.
- Para tocar um som: `playSound(guildId, 'arquivo.ogg')` de `src/voice/connection.ts`. Arquivos `.ogg` (Opus) tocam direto; mp3/wav passam pelo ffmpeg.
