import prisma from "@/lib/client";
import { auth } from "@clerk/nextjs/server";
import React from "react";
import MediaGrid from "@/components/rightMenue/MediaGrid";

export default async function UserMediaCard({ user }) {
  const { userId: currentUser } = await auth();
  if (!currentUser) return null;

  const hasImage = { userId: user.id, AND: [{ img: { not: null } }, { img: { not: "" } }] };
  const [posts, photoCount] = await Promise.all([
    prisma.post.findMany({
      where: hasImage,
      take: 9,
      orderBy: { createdAt: "desc" },
    }),
    prisma.post.count({ where: hasImage }),
  ]);

  return (
    <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-4 animate-slide-in-right">
      <div className="flex items-center justify-between mb-4">
        <span className="font-bold text-gray-900 text-sm">Media</span>
        <span className="text-xs font-semibold text-blue-500 hover:text-blue-600 cursor-pointer transition-colors">
          {photoCount} {photoCount === 1 ? "photo" : "photos"}
        </span>
      </div>
      <MediaGrid posts={posts} />
    </div>
  );
}
