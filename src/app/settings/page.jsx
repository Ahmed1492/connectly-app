import LeftMenue from "@/components/leftMenue/LeftMenue";
import SettingsClient from "@/components/SettingsClient";
import { auth } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import prisma from "@/lib/client";

export const dynamic = "force-dynamic";

export default async function SettingsPage() {
  const { userId } = await auth();
  if (!userId) redirect("/sign-in");

  const [user, blocks] = await Promise.all([
    prisma.user.findUnique({ where: { id: userId } }),
    prisma.block.findMany({
      where: { blockerId: userId },
      include: {
        bloked: { select: { id: true, username: true, avatar: true, name: true, surname: true } },
      },
      orderBy: { createdAt: "desc" },
    }),
  ]);
  if (!user) redirect("/");

  const settings = {
    showOnlineStatus: user.showOnlineStatus,
    allowFriendRequests: user.allowFriendRequests,
    showInSearch: user.showInSearch,
    readReceipts: user.readReceipts,
    profileVisibility: user.profileVisibility,
    storyVisibility: user.storyVisibility,
    emailNotifications: user.emailNotifications,
    emailDigest: user.emailDigest,
    smsAlerts: user.smsAlerts,
    pushNotifications: user.pushNotifications,
    language: user.language,
  };

  return (
    <div className="flex gap-6 pt-6">
      <div className="hidden xl:block w-[30%]">
        <div className="sticky top-20"><LeftMenue type="home" /></div>
      </div>
      <div className="w-full lg:w-[70%] xl:w-[50%]">
        <SettingsClient
          user={user}
          initialSettings={settings}
          blockedUsers={blocks.map((b) => b.bloked)}
        />
      </div>
    </div>
  );
}
