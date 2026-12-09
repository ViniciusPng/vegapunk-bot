import type { Message } from 'discord.js';
import type { Command } from './types';

export const NOME = 'Vega';

/**
 * Se a mensagem chama o Vega ("Vega, entra", "ei vega sai", "@Vega ping"),
 * devolve o que vem depois do nome. Senão devolve null e o bot fica quieto.
 */
export function extrairChamado(message: Message): string | null {
  const botId = message.client.user.id;
  const texto = message.content
    .replace(new RegExp(`<@!?${botId}>`, 'g'), NOME)
    .trim();
  const m = texto.match(new RegExp(`^(?:(?:ei|eai|e aí|oi|ow|ô|o)[\\s,!]+)?${NOME}\\b[\\s,!:.?-]*(.*)$`, 'is'));
  return m ? m[1]!.trim() : null;
}

/** Tira acentos e caixa pra comparar palavras ("Saí" == "sai"). */
export const normalizar = (s: string) =>
  s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();

/** Monta o mapa palavra -> comando a partir dos comandos que aceitam chamado. */
export function mapearPalavras(commands: Iterable<Command>): Map<string, Command> {
  const mapa = new Map<string, Command>();
  for (const cmd of commands) {
    for (const palavra of cmd.chamado?.palavras ?? []) {
      const chave = normalizar(palavra);
      if (mapa.has(chave)) throw new Error(`Palavra de chamado duplicada: "${palavra}"`);
      mapa.set(chave, cmd);
    }
  }
  return mapa;
}

/** Responde a um chamado. Só é usada quando a mensagem tem o nome do Vega. */
export async function responderChamado(message: Message<true>, resto: string, palavras: Map<string, Command>) {
  const [primeira = '', ...demais] = resto.split(/\s+/);
  const cmd = palavras.get(normalizar(primeira.replace(/[^\p{L}\p{N}]/gu, '')));
  if (cmd?.chamado) {
    await cmd.chamado.run(message, demais.join(' '));
    return;
  }
  const opcoes = [...new Set([...palavras.values()].map((c) => c.chamado!.palavras[0]))];
  if (!resto) {
    await message.reply(`Oi! Tô aqui. Me chama assim: ${opcoes.map((o) => `**${NOME}, ${o}**`).join(', ')}.`);
  } else {
    await message.reply(`Não entendi "${resto}". Por enquanto eu sei: ${opcoes.map((o) => `**${o}**`).join(', ')}.`);
  }
}
