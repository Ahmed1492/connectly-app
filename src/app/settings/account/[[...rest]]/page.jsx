import Link from "next/link";
import ThemedUserProfile from "@/components/ThemedUserProfile";
import { auth } from "@clerk/nextjs/server";
import prisma from "@/lib/client";
import Icon from "@/components/Icon";
import { makeT } from "@/lib/i18n";

export const dynamic = "force-dynamic";

// Username, email, password, two-factor, signed-in devices and connected
// accounts are all managed by Clerk. /settings/account/security opens the
// Security tab directly.
export default async function AccountSettingsPage() {
  const { userId } = await auth();
  const u = userId
    ? await prisma.user.findUnique({ where: { id: userId }, select: { language: true } })
    : null;
  const t = makeT(u?.language || "en");

  return (
    <div className="max-w-[1000px] mx-auto pt-6 pb-10 flex flex-col gap-4">
      <Link
        href="/settings"
        className="inline-flex items-center gap-2 self-start h-10 px-3 rounded-lg text-sm font-medium text-gray-700 hover:bg-white"
      >
        <Icon name="chevronRight" size={16} className="rotate-180 rtl:rotate-0" />
        {t("backToSettings")}
      </Link>
      <div dir="ltr" className="flex justify-center">
        <ThemedUserProfile path="/settings/account" routing="path" />
      </div>
    </div>
  );
}
