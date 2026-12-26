"use server";

import { auth, clerkClient } from "@clerk/nextjs/server";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import prisma from "./client";

// Every setting a user may change from /settings, with what each accepts.
const SettingsSchema = z
  .object({
    showOnlineStatus: z.boolean(),
    allowFriendRequests: z.boolean(),
    showInSearch: z.boolean(),
    readReceipts: z.boolean(),
    profileVisibility: z.enum(["public", "followers"]),
    storyVisibility: z.enum(["followers", "private"]),
    emailNotifications: z.boolean(),
    emailDigest: z.boolean(),
    smsAlerts: z.boolean(),
    pushNotifications: z.boolean(),
    language: z.enum(["en", "ar"]),
  })
  .partial()
  .strict();

export type SettingsUpdate = z.infer<typeof SettingsSchema>;

export const updateSettings = async (changes: SettingsUpdate) => {
  const { userId } = await auth();
  if (!userId) throw new Error("Not signed in");

  const parsed = SettingsSchema.safeParse(changes);
  if (!parsed.success || Object.keys(parsed.data).length === 0) {
    throw new Error("Invalid settings");
  }

  await prisma.user.update({ where: { id: userId }, data: parsed.data });

  // Language changes the whole layout (text direction), other settings affect
  // what other people see, so refresh everything that may be cached.
  revalidatePath("/", "layout");
  return { ok: true };
};

export const submitReport = async (message: string, page?: string) => {
  const { userId } = await auth();
  if (!userId) throw new Error("Not signed in");

  const text = z.string().trim().min(10).max(2000).safeParse(message);
  if (!text.success) throw new Error("Please describe the problem in at least 10 characters.");

  await prisma.report.create({
    data: { userId, message: text.data, page: page?.slice(0, 200) || null },
  });
  return { ok: true };
};

export const getBlockedUsers = async () => {
  const { userId } = await auth();
  if (!userId) return [];
  const blocks = await prisma.block.findMany({
    where: { blockerId: userId },
    include: {
      bloked: { select: { id: true, username: true, avatar: true, name: true, surname: true } },
    },
    orderBy: { createdAt: "desc" },
  });
  return blocks.map((b) => b.bloked);
};

export const unblockUser = async (blockedId: string) => {
  const { userId } = await auth();
  if (!userId) throw new Error("Not signed in");
  await prisma.block.deleteMany({ where: { blockerId: userId, blockedId } });
  revalidatePath("/settings");
  return { ok: true };
};

// Deletes the Clerk account and every row that belongs to the user
// (posts, comments, likes, follows, messages… cascade from User).
export const deleteAccount = async (confirmation: string) => {
  const { userId } = await auth();
  if (!userId) throw new Error("Not signed in");
  if (confirmation !== "DELETE") throw new Error("Type DELETE to confirm.");

  await prisma.user.deleteMany({ where: { id: userId } });
  const client = await clerkClient();
  await client.users.deleteUser(userId);
  return { ok: true };
};
