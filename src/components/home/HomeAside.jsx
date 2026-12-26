import Image from "next/image";
import Link from "next/link";
import { auth } from "@clerk/nextjs/server";
import prisma from "@/lib/client";
import FriendRequestList from "@/components/rightMenue/FriendRequestList";

const displayName = (u) =>
  u.name && u.surname ? `${u.name} ${u.surname}` : u.name || u.username;

export default async function HomeAside() {
  const { userId } = await auth();
  if (!userId) return null;

  const [requests, followings] = await Promise.all([
    prisma.followerRequest.findMany({
      where: { receiverId: userId },
      include: { sender: true },
      orderBy: { createdAt: "desc" },
    }),
    prisma.follower.findMany({
      where: { followerId: userId },
      include: {
        following: {
          select: { id: true, username: true, avatar: true, name: true, surname: true },
        },
      },
      orderBy: { createdAt: "desc" },
      take: 5,
    }),
  ]);

  return (
    <div className="flex flex-col gap-5">
      {requests.length > 0 && (
        <section className="bg-white rounded-2xl border border-gray-200 p-4">
          <div className="flex items-baseline justify-between">
            <h2 className="text-[15px] font-semibold text-gray-900">Friend requests</h2>
            <Link href="/friends" className="text-sm font-medium text-blue-600 hover:text-blue-800">
              See all
            </Link>
          </div>
          <div className="mt-3">
            <FriendRequestList requests={requests.slice(0, 3)} variant="calm" />
          </div>
        </section>
      )}

      <section className="bg-white rounded-2xl border border-gray-200 p-4">
        <div className="flex items-baseline justify-between">
          <h2 className="text-[15px] font-semibold text-gray-900">People you follow</h2>
          <Link href="/friends" className="text-sm font-medium text-blue-600 hover:text-blue-800">
            See all
          </Link>
        </div>
        {followings.length === 0 ? (
          <p className="mt-3 text-sm text-gray-500">
            Follow people to see them here.{" "}
            <Link href="/search" className="font-medium text-blue-600 hover:text-blue-800">
              Find friends
            </Link>
          </p>
        ) : (
          <ul className="mt-2 flex flex-col">
            {followings.map(({ following: u }) => (
              <li key={u.id}>
                <Link
                  href={`/profile/${u.username}`}
                  className="flex items-center gap-3 py-2 rounded-xl hover:bg-gray-50 -mx-2 px-2"
                >
                  <Image
                    src={u.avatar || "/noAvatar.png"}
                    alt=""
                    width={40}
                    height={40}
                    className="w-10 h-10 rounded-full object-cover"
                  />
                  <span className="flex flex-col min-w-0">
                    <span className="text-sm font-medium text-gray-900 truncate">{displayName(u)}</span>
                    <span className="text-xs text-gray-500 truncate">@{u.username}</span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
