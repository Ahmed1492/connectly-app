import Link from "next/link";
import { auth } from "@clerk/nextjs/server";
import prisma from "@/lib/client";
import Icon from "@/components/Icon";
import { makeT } from "@/lib/i18n";

export const metadata = { title: "Help center" };

const FAQ = {
  en: [
    ["How do I add friends?", "Open someone's profile and press Follow. They get a friend request; once they accept, their posts and stories show in your feed. You can turn off incoming requests in Settings › Quick settings."],
    ["How do I post a photo?", "On the home page, write in the post box, press Photo (or drag an image onto the box) and press Send. Images can be up to 5 MB."],
    ["Who can see my stories?", "By default, your followers. In Settings › Privacy › Story privacy you can choose Only me. Stories disappear after 24 hours."],
    ["Can I make my profile private?", "Yes. Settings › Privacy › Profile visibility › Followers only hides your posts and follower lists from people who don't follow you."],
    ["How do I block or unblock someone?", "Block from their profile's About card. To unblock, open Settings › Privacy › Blocked users and press Unblock."],
    ["How do I change my password or turn on two-factor?", "Settings › Security opens your account page, where you can change your password, add two-factor authentication and sign out of other devices."],
    ["How do I switch to Arabic or dark mode?", "Settings › Appearance. Language is saved to your account; theme and font size are saved on each device."],
    ["How do I delete my account?", "Settings › Support › Delete account, then type DELETE. This permanently removes your account, posts, comments, likes and messages."],
  ],
  ar: [
    ["كيف أضيف أصدقاء؟", "افتح الملف الشخصي لأي شخص واضغط متابعة. سيصله طلب صداقة، وعند قبوله ستظهر منشوراته وقصصه في صفحتك الرئيسية. يمكنك إيقاف الطلبات الواردة من الإعدادات › إعدادات سريعة."],
    ["كيف أنشر صورة؟", "في الصفحة الرئيسية اكتب في مربع المنشور، واضغط صورة (أو اسحب صورة إلى المربع)، ثم اضغط إرسال. الحد الأقصى لحجم الصورة 5 ميغابايت."],
    ["من يمكنه رؤية قصصي؟", "المتابعون افتراضيًا. يمكنك اختيار «أنا فقط» من الإعدادات › الخصوصية › خصوصية القصص. تختفي القصص بعد 24 ساعة."],
    ["هل يمكنني جعل ملفي الشخصي خاصًا؟", "نعم. الإعدادات › الخصوصية › ظهور الملف الشخصي › المتابعون فقط يخفي منشوراتك وقوائم متابعيك عن غير المتابعين."],
    ["كيف أحظر شخصًا أو ألغي حظره؟", "احظره من بطاقة «حول» في ملفه الشخصي. لإلغاء الحظر افتح الإعدادات › الخصوصية › المستخدمون المحظورون واضغط إلغاء الحظر."],
    ["كيف أغيّر كلمة المرور أو أفعّل المصادقة الثنائية؟", "الإعدادات › الأمان تفتح صفحة حسابك، حيث يمكنك تغيير كلمة المرور وإضافة المصادقة الثنائية وتسجيل الخروج من الأجهزة الأخرى."],
    ["كيف أتحوّل إلى العربية أو الوضع الداكن؟", "الإعدادات › المظهر. تُحفظ اللغة في حسابك، أما السمة وحجم الخط فيُحفظان على كل جهاز."],
    ["كيف أحذف حسابي؟", "الإعدادات › الدعم › حذف الحساب، ثم اكتب DELETE. سيُحذف حسابك ومنشوراتك وتعليقاتك وإعجاباتك ورسائلك نهائيًا."],
  ],
};

export default async function HelpPage() {
  const { userId } = await auth();
  const u = userId
    ? await prisma.user.findUnique({ where: { id: userId }, select: { language: true } })
    : null;
  const lang = u?.language === "ar" ? "ar" : "en";
  const t = makeT(lang);

  return (
    <div className="max-w-[720px] mx-auto pt-6 pb-10 flex flex-col gap-5">
      <Link
        href="/settings"
        className="inline-flex items-center gap-2 self-start h-10 px-3 rounded-lg text-sm font-medium text-gray-700 hover:bg-white"
      >
        <Icon name="chevronRight" size={16} className="rotate-180 rtl:rotate-0" />
        {t("backToSettings")}
      </Link>
      <div className="px-1">
        <h1 className="text-2xl font-bold text-gray-900">{t("help")}</h1>
        <p className="text-sm text-gray-500 mt-1">{t("helpSub")}</p>
      </div>
      <div className="bg-white rounded-2xl border border-gray-200 divide-y divide-gray-200">
        {FAQ[lang].map(([q, a]) => (
          <details key={q} className="group p-5">
            <summary className="flex items-center justify-between gap-4 cursor-pointer list-none text-[15px] font-semibold text-gray-900">
              {q}
              <Icon name="chevronRight" size={16} className="text-gray-500 flex-shrink-0 transition-transform rtl:rotate-180 group-open:rotate-90" />
            </summary>
            <p className="mt-3 text-sm leading-relaxed text-gray-700">{a}</p>
          </details>
        ))}
      </div>
    </div>
  );
}
