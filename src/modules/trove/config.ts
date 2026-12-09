// Ative o módulo definindo TROVE_ENABLED=true e FORUM_CHANNEL_ID no .env
const forumChannelId = process.env.FORUM_CHANNEL_ID ?? '';

export const troveConfig = {
  enabled: process.env.TROVE_ENABLED === 'true' && forumChannelId !== '',
  forumChannelId,
  eventsUrl: 'https://trovesaurus.com/events/2025',
};
