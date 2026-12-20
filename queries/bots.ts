import { desc } from 'drizzle-orm';
import { db } from '@/lib/db';
import { bots, chats, type Bot, type Chat } from '@/lib/db/schema';

export type UserChat = Chat & {
  bot: Bot | null;
  /** All member bots for the chat (populated for both direct and group) */
  bots: Bot[];
};

/**
 * Retrieves all chats ordered by most recent activity.
 * Returns all member bots for group chats.
 */
export async function getUserChats(): Promise<UserChat[]> {
  const userChats = await db.query.chats.findMany({
    orderBy: [desc(chats.lastMessageAt), desc(chats.createdAt)],
    with: {
      members: {
        with: {
          bot: true,
        },
      },
    },
  });

  return userChats.map((chat) => {
    const memberBots = chat.members
      .map((m) => m.bot)
      .filter((b): b is Bot => b != null);
    const firstBot = memberBots[0] ?? null;

    return {
      id: chat.id,
      kind: chat.kind,
      name: chat.name,
      lastMessagePreview: chat.lastMessagePreview,
      lastMessageAt: chat.lastMessageAt,
      createdAt: chat.createdAt,
      bot: firstBot,
      bots: memberBots,
    };
  });
}

/**
 * Retrieves all bots.
 */
export async function getUserBots(): Promise<Bot[]> {
  return db
    .select()
    .from(bots)
    .orderBy(desc(bots.createdAt));
}

// Aliases for convenience
export const getChats = getUserChats;
export const getBots = getUserBots;
