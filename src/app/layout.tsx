import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import Navbar from "@/components/Navbar";
import { ClerkProvider } from "@clerk/nextjs";
import { auth } from "@clerk/nextjs/server";
import { syncUser } from "@/lib/actions";
import prisma from "@/lib/client";
import ThemeProvider, { themeInitScript } from "@/components/ThemeProvider";
import { dirFor } from "@/lib/i18n";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: { default: "Connectly — Social Network", template: "%s | Connectly" },
  description: "Connect with friends, share moments, and discover communities on Connectly.",
  // Icons and the share image come from app/icon.tsx, app/apple-icon.tsx and
  // app/opengraph-image.tsx. Set NEXT_PUBLIC_APP_URL to the live site's address
  // so shared links point their preview image at it.
  metadataBase: new URL(
    process.env.NEXT_PUBLIC_APP_URL ||
      (process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : "http://localhost:3000")
  ),
  openGraph: {
    title: "Connectly — Social Network",
    description: "Connect with friends, share moments, and discover communities.",
    type: "website",
    siteName: "Connectly",
  },
  twitter: {
    card: "summary_large_image",
    title: "Connectly — Social Network",
    description: "Connect with friends, share moments, and discover communities.",
  },
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  await syncUser().catch(() => {});

  // Language is saved on the user (Settings › Appearance › Language).
  let lang = "en";
  // auth() throws on requests the middleware skips (static files, not-found
  // pages), so fall back to English there.
  const { userId } = await auth().catch(() => ({ userId: null }));
  if (userId) {
    const u = await prisma.user
      .findUnique({ where: { id: userId }, select: { language: true } })
      .catch(() => null);
    if (u?.language === "ar") lang = "ar";
  }

  return (
    <ClerkProvider>
      <html lang={lang} dir={dirFor(lang)} suppressHydrationWarning>
        <head>
          <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
        </head>
        <body className={inter.className}>
          <ThemeProvider>
            <div className="w-full bg-white px-4 md:px-7 lg:px-16 xl:px-32 2xl:px-64 sticky top-0 z-50 shadow-sm">
              <Navbar />
            </div>
            <div className="bg-slate-50 min-h-screen px-4 md:px-7 lg:px-16 xl:px-32 2xl:px-64">
              {children}
              <footer className="text-center py-6 mt-8 border-t border-gray-100">
                <p className="text-xs text-gray-500">
                  © {new Date().getFullYear()} <span className="font-semibold text-gray-600">Connectly</span> — Built by <span className="font-semibold text-blue-600">Ahmed Mohamed</span>. All rights reserved.
                </p>
              </footer>
            </div>
          </ThemeProvider>
        </body>
      </html>
    </ClerkProvider>
  );
}
