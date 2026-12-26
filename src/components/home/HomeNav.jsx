import Link from "next/link";
import { auth } from "@clerk/nextjs/server";
import prisma from "@/lib/client";

const icon = {
  home: <path d="M3 11 12 4l9 7v9h-6v-6H9v6H3z" />,
  friends: (
    <>
      <circle cx="9" cy="8" r="4" />
      <path d="M2 21a7 7 0 0 1 14 0M16 4a4 4 0 0 1 0 8M22 21a7 7 0 0 0-4-6.3" />
    </>
  ),
  messages: <path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12Z" />,
  notifications: (
    <>
      <path d="M6 8a6 6 0 1 1 12 0c0 7 3 8 3 8H3s3-1 3-8" />
      <path d="M10 20a2 2 0 0 0 4 0" />
    </>
  ),
  stories: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 8v8M8 12h8" />
    </>
  ),
  events: (
    <>
      <rect x="3" y="4" width="18" height="17" rx="2" />
      <path d="M3 9h18M8 2v4M16 2v4" />
    </>
  ),
  marketplace: <path d="M4 7h16l-1 13H5zM8 7a4 4 0 0 1 8 0" />,
  videos: (
    <>
      <rect x="3" y="5" width="18" height="14" rx="2" />
      <path d="m10 9 5 3-5 3z" />
    </>
  ),
  groups: (
    <>
      <circle cx="12" cy="7" r="3" />
      <circle cx="5" cy="10" r="2" />
      <circle cx="19" cy="10" r="2" />
      <path d="M7 20a5 5 0 0 1 10 0M1 20a4 4 0 0 1 5-3.9M23 20a4 4 0 0 0-5-3.9" />
    </>
  ),
};

function NavIcon({ name }) {
  return (
    <svg
      width="20"
      height="20"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {icon[name]}
    </svg>
  );
}

export default async function HomeNav() {
  const { userId } = await auth();

  let friendRequestCount = 0;
  let unreadNotifCount = 0;
  if (userId) {
    [friendRequestCount, unreadNotifCount] = await Promise.all([
      prisma.followerRequest.count({ where: { receiverId: userId } }),
      prisma.notification.count({ where: { receiverId: userId, read: false } }),
    ]);
  }

  const main = [
    { href: "/", label: "Home", icon: "home", active: true },
    { href: "/friends", label: "Friends", icon: "friends", badge: friendRequestCount },
    { href: "/messages", label: "Messages", icon: "messages" },
    { href: "/notifications", label: "Notifications", icon: "notifications", badge: unreadNotifCount },
    { href: "/stories", label: "Stories", icon: "stories" },
  ];

  const explore = [
    { href: "/groups", label: "Groups", icon: "groups" },
    { href: "/events", label: "Events", icon: "events" },
    { href: "/marketplace", label: "Marketplace", icon: "marketplace" },
    { href: "/videos", label: "Videos", icon: "videos" },
  ];

  const linkClass = (active) =>
    `flex items-center gap-3 px-3.5 py-3 rounded-xl text-[15px] transition-colors ${
      active
        ? "bg-blue-50 text-blue-600 font-semibold"
        : "text-gray-700 hover:bg-white hover:text-gray-900"
    }`;

  const renderLink = (item) => (
    <Link
      key={item.label}
      href={item.href}
      className={linkClass(item.active)}
      aria-current={item.active ? "page" : undefined}
    >
      <NavIcon name={item.icon} />
      <span className="flex-1">{item.label}</span>
      {item.badge ? (
        <span className="bg-blue-600 text-white text-xs font-semibold px-2 py-0.5 rounded-full">
          {item.badge > 9 ? "9+" : item.badge}
        </span>
      ) : null}
    </Link>
  );

  return (
    <nav aria-label="Main" className="flex flex-col gap-1">
      {main.map(renderLink)}
      <div className="h-px bg-gray-200 my-3" />
      <p className="px-3.5 mb-1 text-xs font-semibold text-gray-500 uppercase tracking-wider">
        Explore
      </p>
      {explore.map(renderLink)}
    </nav>
  );
}
