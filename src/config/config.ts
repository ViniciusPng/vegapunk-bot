import dotenv from 'dotenv';

dotenv.config();

const requiredEnvVars = ['DISCORD_TOKEN', 'GUILD_ID'];
for (const envVar of requiredEnvVars) {
  if (!process.env[envVar]) {
    throw new Error(`Missing required environment variable: ${envVar}`);
  }
}

export const config = {
  discord: {
    token: process.env.DISCORD_TOKEN!,
    guildId: process.env.GUILD_ID!,
  },
};
