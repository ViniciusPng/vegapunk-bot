import type {
  ChatInputCommandInteraction,
  Message,
  RESTPostAPIChatInputApplicationCommandsJSONBody,
} from 'discord.js';

/** Um comando slash. Cada arquivo em `commands/` exporta um destes como `default`. */
export interface Command {
  /** Definição enviada ao Discord (use `new SlashCommandBuilder()...toJSON()`). */
  data: RESTPostAPIChatInputApplicationCommandsJSONBody;
  execute(interaction: ChatInputCommandInteraction): Promise<void>;
  /**
   * Opcional: permite chamar o comando pelo nome no chat, ex.: "Vega, entra".
   * `palavras` são os jeitos de pedir (a primeira palavra depois de "Vega").
   */
  chamado?: {
    palavras: string[];
    run(message: Message<true>, resto: string): Promise<void>;
  };
}

/**
 * Um módulo opcional (ex.: Trove). Fica em `src/modules/<nome>/index.ts`
 * e tem os próprios comandos em `src/modules/<nome>/commands/`.
 */
export interface BotModule {
  name: string;
  /** Se retornar false, os comandos do módulo não são carregados. */
  isEnabled(): boolean;
}
