import type { BotModule } from '../../core/types';
import { troveConfig } from './config';

/** Módulo herdado do antigo discord_trove_bot: eventos do Trove (trovesaurus.com). */
export default {
  name: 'trove',
  isEnabled: () => troveConfig.enabled,
} satisfies BotModule;
