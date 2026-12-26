import React from "react";
import LeftMenue from "@/components/leftMenue/LeftMenue";
import RightMenue from "@/components/rightMenue/RightMenue";
import Feed from "@/components/feed/Feed";
import Image from "next/image";
import prisma from "@/lib/client";
import { notFound } from "next/navigation";
import { auth } from "@clerk/nextjs/server";
import ProfileStats from "@/components/ProfileStats";
import UserInfoCard from "@/components/rightMenue/UserInfoCard";
import Loading from "@/components/Loading";
import { Suspense } from "react";
import Icon from "@/components/Icon";
import NoCoverBackground from "@/components/NoCoverBackground";

export const dynamic = "force-dynamic";

export default async function ProfilePage({ params }) {
  const { username } = await params;

  const user = await prisma.user.findFirst({
    where: { username },
    include: {
      _count: {
        select: { followers: true, followings: true, posts: true },
      },
    },
  });

  if (!user) return notFound();

  const { userId: currentUserId } = await auth();
  if (currentUserId) {
    const res = await prisma.block.findFirst({
      where: { blockerId: user.id, blockedId: currentUserId },
    });
    if (res) return notFound();
  }

  // Settings › Profile visibility: "followers" hides posts and follower lists
  // from anyone who is not the owner or a follower.
  const isOwner = currentUserId === user.id;
  const isFollower =
    !!currentUserId &&
    !isOwner &&
    !!(await prisma.follower.findFirst({
      where: { followerId: currentUserId, followingId: user.id },
      select: { id: true },
    }));
  const canSeeContent = isOwner || user.profileVisibility !== "followers" || isFollower;

  // Fetch full data for modal
  const [posts, followers, followings] = !canSeeContent ? [[], [], []] : await Promise.all([
    prisma.post.findMany({
      where: { userId: user.id },
      select: { id: true, img: true, description: true },
      orderBy: { createdAt: "desc" },
    }),
    prisma.follower.findMany({
      where: { followingId: user.id },
      include: { follower: { select: { id: true, username: true, avatar: true, name: true, surname: true } } },
    }),
    prisma.follower.findMany({
      where: { followerId: user.id },
      include: { following: { select: { id: true, username: true, avatar: true, name: true, surname: true } } },
    }),
  ]);

  return (
    <div className="flex gap-6 pt-6">
      <div className="hidden xl:block w-[20%]">
        <div className="sticky top-20">
          <LeftMenue />
        </div>
      </div>

      <div className="w-full lg:w-[70%] xl:w-[50%]">
        <div className="flex flex-col gap-4">
          {/* Profile Header */}
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden animate-fade-in">
            {/* Cover */}
            <div className="w-full h-48 relative">
              {user.cover && user.cover !== "/noCover.jpg" ? (
                <>
                  <Image src={user.cover} alt="" fill className="object-cover" />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/30 to-transparent" />
                </>
              ) : (
                <NoCoverBackground />
              )}
            </div>

            {/* Avatar + Info */}
            <div className="px-6 pb-6">
              <div className="flex items-end justify-between -mt-10 mb-4">
                <div className="relative">
                  <Image
                    src={user.avatar || "/noAvatar.png"}
                    alt=""
                    width={80}
                    height={80}
                    className="w-20 h-20 rounded-full object-cover ring-4 ring-white shadow-lg"
                  />
                  {user.showOnlineStatus && (
                    <span className="absolute bottom-1 end-1 w-4 h-4 bg-green-400 rounded-full border-2 border-white" />
                  )}
                </div>
              </div>

              <div className="flex flex-col gap-1 mb-4">
                <h1 className="text-xl font-bold text-gray-900">
                  {user.name && user.surname ? user.name + " " + user.surname : user.username}
                </h1>
                <p className="text-sm text-gray-400">@{user.username}</p>
              </div>

              {/* Stats */}
              <ProfileStats
                username={user.username}
                posts={posts}
                followers={followers}
                followings={followings}
                counts={user._count}
              />
            </div>
          </div>

          {/* On narrow screens the right panel is hidden, so show its About card here
              (Follow / Message / Block, or Edit Profile on your own page). */}
          <div className="lg:hidden">
            <Suspense fallback={<Loading />}>
              <UserInfoCard user={user} />
            </Suspense>
          </div>

          {canSeeContent ? (
            <Feed username={user?.username} />
          ) : (
            <div className="bg-white rounded-2xl border border-gray-200 p-10 text-center">
              <div className="w-12 h-12 mx-auto mb-3 rounded-full bg-gray-100 text-gray-600 flex items-center justify-center">
                <Icon name="lock" size={22} />
              </div>
              <p className="font-semibold text-gray-900">This profile is private</p>
              <p className="text-sm text-gray-500 mt-1">Follow @{user.username} to see their posts.</p>
            </div>
          )}
        </div>
      </div>

      <div className="hidden lg:block w-[34%]">
        <div className="sticky top-20">
          <RightMenue user={user} hideMedia={!canSeeContent} />
        </div>
      </div>
    </div>
  );
}
