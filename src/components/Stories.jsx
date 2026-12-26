import prisma from "@/lib/client";
import { auth } from "@clerk/nextjs/server";
import Image from "next/image";
import React from "react";
import StoryList from "@/components/StoryList";
export default async function Stories() {
  const { userId: currentUserId } = await auth();
  if (!currentUserId) return null;

  const followings = await prisma.follower.findMany({
    where: {
      followerId: currentUserId,
    },
    select: {
      followingId: true,
    },
  });
  const followingsId = followings.map((f) => f.followingId);

  const ids = [currentUserId, ...followingsId];
  const stories = await prisma.story.findMany({
    where: {
      expirseAt: {
        // Grather This Date
        gt: new Date(),
      },
      // My own stories and stories from people I follow
      userId: { in: ids },
      // Others' stories set to "Only me" (Settings › Story privacy) stay hidden.
      OR: [{ userId: currentUserId }, { user: { storyVisibility: "followers" } }],
    },
    include: {
      user: true,
    },
  });

  return (
    <section aria-label="Stories" className="overflow-x-auto scrollbar-hidden px-1 py-1">
      <div className="flex gap-5 w-max">
        <StoryList stories={stories} userId={currentUserId} />
      </div>
    </section>
  );
}
