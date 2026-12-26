import { auth } from "@clerk/nextjs/server";
import prisma from "@/lib/client";
import MessagesClient from "@/components/messages/MessagesClient";

export const dynamic = "force-dynamic";

export default async function MessagesPage({ searchParams }) {
  const { userId } = await auth();
  if (!userId) return null;

  const params = await searchParams;
  const activeConvId = params?.conv ? parseInt(params.conv) : null;

  // Get all conversations
  const conversations = await prisma.conversation.findMany({
    where: { participants: { some: { userId } } },
    include: {
      participants: {
        include: {
          user: { select: { id: true, username: true, avatar: true, name: true, surname: true, readReceipts: true } },
        },
      },
      messages: {
        orderBy: { createdAt: "desc" },
        take: 1,
      },
    },
    orderBy: { updatedAt: "desc" },
  });

  // Get active conversation messages
  let activeConversation = null;
  if (activeConvId) {
    activeConversation = await prisma.conversation.findFirst({
      where: {
        id: activeConvId,
        participants: { some: { userId } },
      },
      include: {
        participants: {
          include: {
            user: { select: { id: true, username: true, avatar: true, name: true, surname: true, readReceipts: true } },
          },
        },
        messages: {
          orderBy: { createdAt: "asc" },
          include: {
            sender: { select: { id: true, username: true, avatar: true } },
          },
        },
      },
    });

    // Mark messages as read
    if (activeConversation) {
      await prisma.message.updateMany({
        where: { conversationId: activeConvId, read: false, senderId: { not: userId } },
        data: { read: true },
      });
    }
  }

  // Settings › Read receipts: shown only when both people have them on.
  const me = await prisma.user.findUnique({ where: { id: userId }, select: { readReceipts: true } });

  // Get followings to start new conversations
  const followings = await prisma.follower.findMany({
    where: { followerId: userId },
    include: {
      following: { select: { id: true, username: true, avatar: true, name: true, surname: true } },
    },
    take: 20,
  });

  return (
    <MessagesClient
      conversations={conversations}
      activeConversation={activeConversation}
      currentUserId={userId}
      myReadReceipts={me?.readReceipts !== false}
      followings={followings.map((f) => f.following)}
    />
  );
}
