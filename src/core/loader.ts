import { readdir } from 'node:fs/promises';
import { join } from 'node:path';
import type { BotModule, Command } from './types';

const SRC_DIR = join(import.meta.dir, '..');
const isSourceFile = (f: string) => /\.(ts|js)$/.test(f) && !f.endsWith('.d.ts');

async function exists(dir: string) {
  try {
    await readdir(dir);
    return true;
  } catch {
    return false;
  }
}

function isCommand(value: unknown): value is Command {
  const v = value as Command | undefined;
  return !!v && typeof v.data?.name === 'string' && typeof v.execute === 'function';
}

/** Importa todos os arquivos de uma pasta; cada um deve ter `export default` de um Command. */
export async function loadCommandsFrom(dir: string): Promise<Command[]> {
  if (!(await exists(dir))) return [];
  const files = (await readdir(dir)).filter(isSourceFile).sort();
  const commands: Command[] = [];
  for (const file of files) {
    const mod = await import(join(dir, file));
    if (!isCommand(mod.default)) {
      console.warn(`⚠️  ${join(dir, file)} não exporta um comando válido (export default { data, execute }), pulando`);
      continue;
    }
    commands.push(mod.default);
  }
  return commands;
}

/** Carrega os comandos de `src/commands/` e dos módulos ativos em `src/modules/`. */
export async function loadAllCommands(): Promise<Map<string, Command>> {
  const commands = await loadCommandsFrom(join(SRC_DIR, 'commands'));

  const modulesDir = join(SRC_DIR, 'modules');
  if (await exists(modulesDir)) {
    const entries = await readdir(modulesDir, { withFileTypes: true });
    for (const entry of entries.filter((e) => e.isDirectory())) {
      const moduleDir = join(modulesDir, entry.name);
      const { default: botModule } = (await import(join(moduleDir, 'index.ts'))) as { default: BotModule };
      if (!botModule.isEnabled()) {
        console.log(`⏸️  Módulo "${botModule.name}" desativado`);
        continue;
      }
      const moduleCommands = await loadCommandsFrom(join(moduleDir, 'commands'));
      console.log(`🧩 Módulo "${botModule.name}" ativo (${moduleCommands.length} comando(s))`);
      commands.push(...moduleCommands);
    }
  }

  const byName = new Map<string, Command>();
  for (const cmd of commands) {
    if (byName.has(cmd.data.name)) throw new Error(`Comando duplicado: /${cmd.data.name}`);
    byName.set(cmd.data.name, cmd);
  }
  return byName;
}
