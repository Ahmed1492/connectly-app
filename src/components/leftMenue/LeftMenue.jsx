import React, { Suspense } from "react";
import ProfileCart from "@/components/leftMenue/ProfileCart";
import Ads from "@/components/leftMenue/Ads";
import Image from "next/image";
import Link from "next/link";
import { auth } from "@clerk/nextjs/server";
import prisma from "@/lib/client";
import Icon from "@/components/Icon";

const exploreLinks = [
  { href: "/marketplace", icon: "marketplace", label: "Marketplace", desc: "Buy & sell items" },
  { href: "/events", icon: "events", label: "Events", desc: "Upcoming events" },
  { href: "/groups", icon: "groups", label: "Groups", desc: "Join communities" },
  { href: "/videos", icon: "videos", label: "Videos", desc: "Watch & share" },
  { href: "/news", icon: "news", label: "News Feed", desc: "Latest updates" },
  { href: "/courses", icon: "courses", label: "Courses", desc: "Learn something new" },
];

const shortcutLinks = [
  { href: "/", icon: "posts", label: "My Posts" },
  { href: "/", icon: "albums", label: "Albums" },
  { href: "/", icon: "activity", label: "Activity" },
  { href: "/settings", icon: "settings", label: "Settings" },
  { href: "/search", icon: "search", label: "Search" },
];

const sectionLabel = "text-xs font-semibold text-gray-500 uppercase tracking-wider px-2 mb-2";
const linkRow = "w-full flex items-center gap-3 px-2 py-2.5 rounded-xl text-gray-700 hover:bg-gray-50 hover:text-gray-900 transition-colors";

export default async function LeftMenue({ type }) {
  const { userId } = await auth();

  let friendRequestCount = 0;
  let unreadNotifCount = 0;
  let onlineFriends = [];

  if (userId) {
    const [requests, notifs, followings] = await Promise.all([
      prisma.followerRequest.count({ where: { receiverId: userId } }),
      prisma.notification.count({ where: { receiverId: userId, read: false } }),
      prisma.follower.findMany({
        where: { followerId: userId },
        include: { following: { select: { id: true, username: true, avatar: true, name: true } } },
        take: 6,
      }),
    ]);
    friendRequestCount = requests;
    unreadNotifCount = notifs;
    onlineFriends = followings.map((f) => f.following);
  }

  const mainLinks = [
    { href: "/", icon: "home", label: "Home", badge: null },
    { href: "/friends", icon: "friends", label: "Friends", badge: friendRequestCount || null },
    { href: "/messages", icon: "message", label: "Messages", badge: null },
    { href: "/notifications", icon: "bell", label: "Notifications", badge: unreadNotifCount || null },
    { href: "/stories", icon: "stories", label: "Stories", badge: null },
  ];

  return (
    <div className="flex flex-col gap-4">
      {type === "home" && (
        <Suspense fallback={
          <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden">
            <div className="h-28 skeleton" />
            <div className="p-4 flex flex-col items-center gap-3">
              <div className="w-14 h-14 rounded-full skeleton -mt-7" />
              <div className="h-4 w-28 rounded skeleton" />
              <div className="h-3 w-20 rounded skeleton" />
              <div className="h-8 w-full rounded-xl skeleton mt-2" />
            </div>
          </div>
        }>
          <ProfileCart />
        </Suspense>
      )}

      {/* Main Navigation */}
      <nav aria-label="Main" className="bg-white rounded-2xl border border-gray-200 p-3">
        <p className={sectionLabel}>Navigation</p>
        {mainLinks.map((item) => (
          <Link key={item.label} href={item.href} className={linkRow}>
            <Icon name={item.icon} size={20} className="flex-shrink-0 text-gray-600" />
            <span className="font-medium text-[15px] flex-1">{item.label}</span>
            {item.badge ? (
              <span className="bg-blue-600 text-white text-xs font-semibold px-2 py-0.5 rounded-full">
                {item.badge > 9 ? "9+" : item.badge}
              </span>
            ) : null}
          </Link>
        ))}
      </nav>

      {/* Explore */}
      <div className="bg-white rounded-2xl border border-gray-200 p-3">
        <p className={sectionLabel}>Explore</p>
        {exploreLinks.map((item) => (
          <Link key={item.label} href={item.href} className={linkRow}>
            <Icon name={item.icon} size={20} className="flex-shrink-0 text-gray-600" />
            <span className="flex flex-col flex-1 min-w-0">
              <span className="font-medium text-[15px] leading-tight">{item.label}</span>
              <span className="text-xs text-gray-500 truncate">{item.desc}</span>
            </span>
          </Link>
        ))}
      </div>

      {/* Shortcuts */}
      <div className="bg-white rounded-2xl border border-gray-200 p-3">
        <p className={sectionLabel}>Shortcuts</p>
        <div className="grid grid-cols-2 gap-1">
          {shortcutLinks.map((item) => (
            <Link
              key={item.label}
              href={item.href}
              className="w-full flex items-center gap-2 px-2 py-2.5 rounded-xl text-gray-700 hover:bg-gray-50 hover:text-gray-900 transition-colors"
            >
              <Icon name={item.icon} size={16} className="flex-shrink-0 text-gray-600" />
              <span className="font-medium text-sm truncate">{item.label}</span>
            </Link>
          ))}
        </div>
      </div>

      {/* Online Friends */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-3">
        <div className="flex items-center justify-between px-2 mb-3">
          <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Following</p>
          <Link href="/friends" className="text-[10px] font-semibold text-blue-500 cursor-pointer hover:text-blue-600">See All</Link>
        </div>
        {onlineFriends.length === 0 ? (
          <p className="text-xs text-gray-400 text-center py-3">Follow people to see them here</p>
        ) : (
          <div className="flex flex-col gap-1">
            {onlineFriends.map((friend) => (
              <Link
                key={friend.id}
                href={`/profile/${friend.username}`}
                className="flex items-center gap-2.5 p-2 rounded-xl hover:bg-gray-50 transition-all duration-200 group"
              >
                <div className="relative flex-shrink-0">
                  <Image
                    src={friend.avatar || "/noAvatar.png"}
                    alt={friend.username}
                    width={34}
                    height={34}
                    className="w-8 h-8 rounded-full object-cover ring-2 ring-transparent group-hover:ring-blue-200 transition-all"
                  />
                </div>
                <div className="flex flex-col min-w-0">
                  <span className="text-xs font-semibold text-gray-800 truncate group-hover:text-blue-600 transition-colors">
                    {friend.name || friend.username}
                  </span>
                  <span className="text-[10px] text-gray-400">@{friend.username}</span>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>

      <Ads size="sm" />
    </div>
  );
}
