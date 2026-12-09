import { join } from 'node:path';
import {
  AudioPlayerStatus,
  createAudioPlayer,
  createAudioResource,
  entersState,
  getVoiceConnection,
  joinVoiceChannel,
  NoSubscriberBehavior,
  StreamType,
  VoiceConnectionStatus,
  type AudioPlayer,
  type VoiceConnection,
} from '@discordjs/voice';
import type { VoiceBasedChannel } from 'discord.js';

export const SOUNDS_DIR = join(import.meta.dir, '..', '..', 'assets', 'sounds');

/** Um player de áudio por servidor, reaproveitado enquanto o bot estiver na call. */
const players = new Map<string, AudioPlayer>();

export function getPlayer(guildId: string): AudioPlayer {
  let player = players.get(guildId);
  if (!player) {
    player = createAudioPlayer({ behaviors: { noSubscriber: NoSubscriberBehavior.Pause } });
    player.on('error', (err) => console.error(`🔊 Erro no player (${guildId}):`, err.message));
    players.set(guildId, player);
  }
  return player;
}

/** Entra (ou muda) para o canal de voz e espera a conexão ficar pronta. */
export async function connectTo(channel: VoiceBasedChannel): Promise<VoiceConnection> {
  const connection = joinVoiceChannel({
    channelId: channel.id,
    guildId: channel.guild.id,
    adapterCreator: channel.guild.voiceAdapterCreator,
    selfDeaf: false,
  });

  if (!connection.listenerCount('stateChange')) watchConnection(connection, channel.guild.id);

  try {
    await entersState(connection, VoiceConnectionStatus.Ready, 20_000);
  } catch (err) {
    disconnect(channel.guild.id);
    throw err;
  }

  connection.subscribe(getPlayer(channel.guild.id));
  return connection;
}

/** Reconecta se o Discord derrubar a conexão; limpa tudo se o bot foi expulso do canal. */
function watchConnection(connection: VoiceConnection, guildId: string) {
  connection.on('stateChange', async (_old, state) => {
    if (state.status === VoiceConnectionStatus.Destroyed) {
      players.get(guildId)?.stop(true);
      players.delete(guildId);
      return;
    }
    if (state.status !== VoiceConnectionStatus.Disconnected) return;
    try {
      // Se em 5s ele começar a reconectar sozinho (ex.: foi movido de canal), deixa seguir.
      await Promise.race([
        entersState(connection, VoiceConnectionStatus.Signalling, 5_000),
        entersState(connection, VoiceConnectionStatus.Connecting, 5_000),
      ]);
    } catch {
      // Foi desconectado de verdade (kick, canal apagado...).
      if (connection.state.status !== VoiceConnectionStatus.Destroyed) connection.destroy();
    }
  });
}

/** Sai da call do servidor. Retorna false se o bot não estava em nenhuma. */
export function disconnect(guildId: string): boolean {
  const connection = getVoiceConnection(guildId);
  if (!connection) return false;
  connection.destroy();
  return true;
}

/**
 * Toca um som de `assets/sounds/`. Arquivos `.ogg` (Opus) vão direto pro Discord;
 * qualquer outro formato (mp3, wav...) passa pelo ffmpeg.
 */
export async function playSound(guildId: string, file: string): Promise<void> {
  const player = getPlayer(guildId);
  const path = join(SOUNDS_DIR, file);
  const inputType = file.endsWith('.ogg') ? StreamType.OggOpus : StreamType.Arbitrary;
  player.play(createAudioResource(path, { inputType }));
  await entersState(player, AudioPlayerStatus.Playing, 5_000);
}
