"use server";

import { auth } from "@clerk/nextjs/server";
import prisma from "./client";
import { object, z } from "zod";
import { revalidatePath } from "next/cache";

export const syncUser = async () => {
  const { userId } = await auth();
  if (!userId) return;
  const { currentUser } = await import("@clerk/nextjs/server");
  const clerkUser = await currentUser();
  if (!clerkUser) return;
  const username =
    clerkUser.username ||
    clerkUser.emailAddresses?.[0]?.emailAddress?.split("@")[0] ||
    userId;
  await prisma.user.upsert({
    where: { id: userId },
    // Runs on every page load: only keep the avatar in step with Clerk. Name and
    // surname are edited in the app (Edit Profile), so don't overwrite them here.
    update: {
      avatar: clerkUser.imageUrl || "/noAvatar.png",
    },
    create: {
      id: userId,
      username,
      avatar: clerkUser.imageUrl || "/noAvatar.png",
      cover: null,
      name: clerkUser.firstName || null,
      surname: clerkUser.lastName || null,
    },
  });
};

export const switchFollow = async (userId: string) => {
  const { userId: currentUser } = await auth();
  if (!currentUser) throw new Error("User not Authenticated");

  try {
    const existingFollow = await prisma.follower.findFirst({
      where: {
        followerId: currentUser,
        followingId: userId,
      },
    });

    if (existingFollow) {
      await prisma.follower.delete({
        where: {
          id: existingFollow.id,
        },
      });
    } else {
      const isSentFollowRequest = await prisma.followerRequest.findFirst({
        where: {
          senderId: currentUser,
          receiverId: userId,
        },
      });
      if (isSentFollowRequest) {
        await prisma.followerRequest.delete({
          where: {
            id: isSentFollowRequest.id,
          },
        });
      } else {
        if (userId === currentUser || (await isBlockedBetween(currentUser, userId))) {
          throw new Error("Cannot follow this user");
        }
        // Settings › Allow friend requests
        const target = await prisma.user.findUnique({
          where: { id: userId },
          select: { allowFriendRequests: true },
        });
        if (!target?.allowFriendRequests) {
          throw new Error("This user isn't accepting friend requests");
        }
        await prisma.followerRequest.create({
          data: {
            senderId: currentUser,
            receiverId: userId,
          },
        });
        // Notify receiver of follow request
        await prisma.notification.create({
          data: { type: "follow_request", senderId: currentUser, receiverId: userId },
        });
      }
    }
  } catch (error) {
    console.log(error);
    throw new Error("Some Thing Went Wrong");
  }
};

export const switchBlock = async (userId: string) => {
  const { userId: currentUserId } = await auth();
  if (!currentUserId) throw new Error("User Is Not Authenticated");
  try {
    const existingBlock = await prisma.block.findFirst({
      where: {
        blockerId: currentUserId,
        blockedId: userId,
      },
    });
    if (existingBlock) {
      await prisma.block.delete({
        where: {
          id: existingBlock.id,
        },
      });
    } else {
      // Blocking also ends any follow or pending follow request, both ways.
      await prisma.$transaction([
        prisma.block.create({
          data: {
            blockerId: currentUserId,
            blockedId: userId,
          },
        }),
        prisma.follower.deleteMany({
          where: {
            OR: [
              { followerId: currentUserId, followingId: userId },
              { followerId: userId, followingId: currentUserId },
            ],
          },
        }),
        prisma.followerRequest.deleteMany({
          where: {
            OR: [
              { senderId: currentUserId, receiverId: userId },
              { senderId: userId, receiverId: currentUserId },
            ],
          },
        }),
      ]);
    }
  } catch (error) {
    console.log(error);
    throw new Error("Some Thing Went Wrong");
  }
  revalidatePath("/");
};

// True when either user has blocked the other.
const isBlockedBetween = async (a: string, b: string) => {
  const block = await prisma.block.findFirst({
    where: {
      OR: [
        { blockerId: a, blockedId: b },
        { blockerId: b, blockedId: a },
      ],
    },
    select: { id: true },
  });
  return !!block;
};

export const acceptFollowRequest = async (userId: string) => {
  const { userId: currentUser } = await auth();
  if (!currentUser) throw new Error("You Are Not Authenticated");
  try {
    const existingFollowReques = await prisma.followerRequest.findFirst({
      where: {
        senderId: userId,
        receiverId: currentUser,
      },
    });
    if (existingFollowReques) {
      await prisma.followerRequest.delete({
        where: {
          id: existingFollowReques.id,
        },
      });

      await prisma.follower.create({
        data: {
          followerId: userId,
          followingId: currentUser,
        },
      });
      // Notify the accepted user
      await prisma.notification.create({
        data: { type: "follow_accept", senderId: currentUser, receiverId: userId },
      });
    }
  } catch (error) {
    console.log(error);
    throw new Error("Some Thing went Wrong !");
  }
};

export const rejectFollowRequest = async (userId: string) => {
  const { userId: currentUser } = await auth();
  if (!currentUser) throw new Error("You Are Not Authenticated");
  try {
    const existingFollowReques = await prisma.followerRequest.findFirst({
      where: {
        senderId: userId,
        receiverId: currentUser,
      },
    });
    if (existingFollowReques) {
      await prisma.followerRequest.delete({
        where: {
          id: existingFollowReques.id,
        },
      });
    }
  } catch (error) {
    console.log(error);
    throw new Error("Some Thing went Wrong !");
  }
};

export const updateProfile = async (
  prevState: { success: boolean; error: boolean },
  payload: { formData: FormData; cover: string }
) => {
  const { formData, cover } = payload;
  // The form is pre-filled with the current values, so an empty field means
  // "clear it": store null instead of skipping the field.
  const PROFILE_FIELDS = ["name", "surname", "description", "city", "school", "work", "website"];
  const filteredFields = Object.fromEntries(
    PROFILE_FIELDS.filter((key) => formData.has(key)).map((key) => {
      const value = String(formData.get(key) ?? "").trim();
      return [key, value === "" ? null : value];
    })
  );

  const Profile = z.object({
    cover: z.string().optional(),
    name: z.string().max(60).nullable().optional(),
    surname: z.string().max(60).nullable().optional(),
    description: z.string().max(255).nullable().optional(),
    city: z.string().max(60).nullable().optional(),
    school: z.string().max(60).nullable().optional(),
    work: z.string().max(60).nullable().optional(),
    website: z.string().max(60).nullable().optional(),
  });

  // No new cover uploaded means "keep the current one", so leave it out.
  const validatedFileds = Profile.safeParse({
    ...(cover ? { cover } : {}),
    ...filteredFields,
  });
  if (!validatedFileds.success) {
    console.log(validatedFileds.error.flatten().fieldErrors);
    return { success: false, error: true };
  }
  try {
    const { userId: currentUser } = await auth();
    if (!currentUser) return { success: false, error: true };
    await prisma.user.update({
      where: {
        id: currentUser,
      },
      data: validatedFileds.data,
    });
    return { success: true, error: false };
  } catch (error) {
    console.log(error);
    return { success: false, error: true };
  }
};

export const switchLike = async (postId: number) => {
  const { userId } = await auth();
  if (!userId) throw new Error("you Are Not Authenticateted");

  try {
    const existingLike = await prisma.like.findFirst({
      where: { userId, postId },
    });
    if (existingLike) {
      await prisma.like.delete({ where: { id: existingLike.id } });
    } else {
      await prisma.like.create({ data: { postId, userId } });
      // Notify post owner (not self)
      const post = await prisma.post.findUnique({ where: { id: postId }, select: { userId: true } });
      if (post && post.userId !== userId) {
        await prisma.notification.create({
          data: { type: "like", senderId: userId, receiverId: post.userId, postId },
        });
      }
    }
  } catch (error) {
    console.log(error);
    throw new Error("Some Thing Wnt Wrong");
  }
};

export const addComment = async (postId: number, description: string) => {
  const { userId } = await auth();
  if (!userId) throw new Error("User not Authenticated");

  try {
    const createdComment = await prisma.comment.create({
      data: { description, userId, postId },
      include: { user: true },
    });
    // Notify post owner (not self)
    const post = await prisma.post.findUnique({ where: { id: postId }, select: { userId: true } });
    if (post && post.userId !== userId) {
      await prisma.notification.create({
        data: { type: "comment", senderId: userId, receiverId: post.userId, postId, commentId: createdComment.id },
      });
    }
    return createdComment;
  } catch (error) {
    console.log(error);
    throw new Error("Some Thing Went Wrong");
  }
};

export const addPost = async (formData: FormData, img: string) => {
  const desc = formData.get("desc") as string;
  const Desc = z.string().min(1).max(255);
  const validatedDesc = Desc.safeParse(desc);
  const { userId } = await auth();
  if (!userId) throw new Error("You Are Not Authanticated");

  if (!validatedDesc.success) {
    return "description is not valid  ";
  }
  try {
    console.log("addPost userId:", userId);
    await prisma.post.create({
      data: {
        description: validatedDesc.data,
        userId,
        img,
      },
    });
    revalidatePath("/");
  } catch (error) {
    console.error("addPost error:", JSON.stringify(error, null, 2));
    throw new Error(error instanceof Error ? error.message : String(error));
  }
};

export const addStory = async (img: string) => {
  const { userId } = await auth();
  if (!userId) throw new Error("You Are Not Authanticated");
  try {
    const createdStory = await prisma.story.create({
      data: {
        userId,
        img,
        expirseAt: new Date(Date.now() + 24 * 60 * 60 * 1000),
      },
      include: {
        user: true,
      },
    });
    return createdStory;
  } catch (error) {
    console.log(error);
    throw new Error("some thing went wrong!");
  }
};

export const updatePost = async (postId: number, description: string) => {
  const { userId: currentUser } = await auth();
  if (!currentUser) throw new Error("User not Authenticated");
  const Desc = z.string().min(1).max(255);
  const validated = Desc.safeParse(description);
  if (!validated.success) throw new Error("Invalid description");
  try {
    await prisma.post.update({
      where: { id: postId, userId: currentUser },
      data: { description: validated.data },
    });
    revalidatePath("/");
  } catch (error) {
    console.log(error);
    throw new Error("Something went wrong");
  }
};

export const deletePost = async (postId: number) => {
  const { userId: currentUser } = await auth();
  if (!currentUser) throw new Error("User not Authenticated");
  try {
    await prisma.post.delete({
      where: {
        userId: currentUser,
        id: postId,
      },
    });
    revalidatePath("/");
  } catch (error) {
    console.log(error);
    throw new Error("Some Thing Went Wrong");
  }
};

export const deleteComment = async (commentId: number, postId: number) => {
  const { userId } = await auth();
  if (!userId) throw new Error("User not Authenticated");
  try {
    await prisma.comment.delete({
      where: {
        id: commentId,
        postId,
        userId,
      },
    });
    revalidatePath("/");
  } catch (error) {
    console.log(error);
    throw new Error("Some Thing Went Wrong");
  }
};

export const searchUsers = async (query: string) => {
  // Validate query with zod
  const QuerySchema = z.string().trim().min(1).max(50);
  const validatedQuery = QuerySchema.safeParse(query);

  if (!validatedQuery.success) {
    throw new Error("Invalid query string");
  }

  const q = validatedQuery.data;
  const { userId } = await auth();
  const blocked = userId
    ? await prisma.block.findMany({
        where: { OR: [{ blockerId: userId }, { blockedId: userId }] },
        select: { blockerId: true, blockedId: true },
      })
    : [];
  const hiddenIds = blocked.map((b) => (b.blockerId === userId ? b.blockedId : b.blockerId));

  // Match any word of the query against username, first or last name,
  // ignoring case ("ahmed m" finds "Ahmed Mahmed").
  const words = q.split(/\s+/).slice(0, 3);
  const wordMatch = (w: string) => ({
    OR: [
      { username: { contains: w, mode: "insensitive" as const } },
      { name: { contains: w, mode: "insensitive" as const } },
      { surname: { contains: w, mode: "insensitive" as const } },
    ],
  });

  try {
    const users = await prisma.user.findMany({
      where: {
        // Hidden users (Settings › Show in search results) never appear.
        showInSearch: true,
        id: { notIn: hiddenIds },
        AND: words.map(wordMatch),
      },
      select: { id: true, username: true, avatar: true, name: true, surname: true },
      take: 20,
    });

    // Best matches first: names or usernames that start with the query.
    const lower = q.toLowerCase();
    const score = (u: (typeof users)[number]) => {
      const full = `${u.name ?? ""} ${u.surname ?? ""}`.trim().toLowerCase();
      if (u.username.toLowerCase().startsWith(lower) || full.startsWith(lower)) return 0;
      if ((u.name ?? "").toLowerCase().startsWith(lower) || (u.surname ?? "").toLowerCase().startsWith(lower)) return 1;
      return 2;
    };
    return users.sort((a, b) => score(a) - score(b)).slice(0, 8);
  } catch (error) {
    console.error("Error fetching users:", error);
    throw new Error("Something went wrong while fetching users!");
  }
};

export const markNotificationsRead = async () => {
  const { userId } = await auth();
  if (!userId) return;
  await prisma.notification.updateMany({
    where: { receiverId: userId, read: false },
    data: { read: true },
  });
};

export const getNotifications = async () => {
  const { userId } = await auth();
  if (!userId) return [];
  return prisma.notification.findMany({
    where: { receiverId: userId },
    include: { sender: { select: { username: true, avatar: true, name: true, surname: true } } },
    orderBy: { createdAt: "desc" },
    take: 20,
  });
};

export const getOrCreateConversation = async (otherUserId: string) => {
  const { userId } = await auth();
  if (!userId) throw new Error("Not authenticated");
  if (otherUserId === userId) throw new Error("Cannot message yourself");
  if (await isBlockedBetween(userId, otherUserId)) throw new Error("Cannot message this user");

  // Find existing conversation between the two users
  const existing = await prisma.conversation.findFirst({
    where: {
      AND: [
        { participants: { some: { userId } } },
        { participants: { some: { userId: otherUserId } } },
      ],
    },
    include: {
      participants: { include: { user: { select: { id: true, username: true, avatar: true, name: true, surname: true } } } },
      messages: { orderBy: { createdAt: "asc" }, include: { sender: { select: { id: true, username: true, avatar: true } } } },
    },
  });

  if (existing) return existing;

  // Create new conversation
  return prisma.conversation.create({
    data: {
      participants: {
        create: [{ userId }, { userId: otherUserId }],
      },
    },
    include: {
      participants: { include: { user: { select: { id: true, username: true, avatar: true, name: true, surname: true } } } },
      messages: { orderBy: { createdAt: "asc" }, include: { sender: { select: { id: true, username: true, avatar: true } } } },
    },
  });
};

export const sendMessage = async (conversationId: number, text: string) => {
  const { userId } = await auth();
  if (!userId) throw new Error("Not authenticated");
  const TextSchema = z.string().min(1).max(1000);
  const validated = TextSchema.safeParse(text);
  if (!validated.success) throw new Error("Invalid message");

  // Only a participant may post, and not while either side has blocked the other.
  const participants = await prisma.conversationParticipant.findMany({
    where: { conversationId },
    select: { userId: true },
  });
  if (!participants.some((p) => p.userId === userId)) throw new Error("Not a participant");
  const other = participants.find((p) => p.userId !== userId);
  if (other && (await isBlockedBetween(userId, other.userId))) {
    throw new Error("Cannot message this user");
  }

  const [message] = await prisma.$transaction([
    prisma.message.create({
      data: { text: validated.data, senderId: userId, conversationId },
      include: { sender: { select: { id: true, username: true, avatar: true } } },
    }),
    prisma.conversation.update({
      where: { id: conversationId },
      data: { updatedAt: new Date() },
    }),
  ]);

  // Notify the other participant
  const conversation = await prisma.conversation.findUnique({
    where: { id: conversationId },
    include: { participants: true },
  });
  const receiver = conversation?.participants.find((p) => p.userId !== userId);
  if (receiver) {
    await prisma.notification.create({
      data: { type: "message", senderId: userId, receiverId: receiver.userId, conversationId },
    });
  }

  return message;
};

export const getConversations = async () => {
  const { userId } = await auth();
  if (!userId) return [];

  return prisma.conversation.findMany({
    where: { participants: { some: { userId } } },
    include: {
      participants: {
        include: { user: { select: { id: true, username: true, avatar: true, name: true, surname: true, readReceipts: true } } },
      },
      messages: {
        orderBy: { createdAt: "desc" },
        take: 1,
        include: { sender: { select: { id: true, username: true } } },
      },
    },
    orderBy: { updatedAt: "desc" },
  });
};

export const markMessagesRead = async (conversationId: number) => {
  const { userId } = await auth();
  if (!userId) return;
  await prisma.message.updateMany({
    where: { conversationId, read: false, senderId: { not: userId } },
    data: { read: true },
  });
};

export const fetchNotifications = async () => {
  "use server";
  const { userId } = await auth();
  if (!userId) return [];
  return prisma.notification.findMany({
    where: { receiverId: userId },
    include: {
      sender: { select: { username: true, avatar: true, name: true, surname: true } },
    },
    orderBy: { createdAt: "desc" },
    take: 20,
  });
};
