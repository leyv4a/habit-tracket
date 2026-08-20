import type { Metadata, Viewport } from "next";
import "./globals.css";
import { Sidebar } from "@/components/sidebar";
import { MobileNavProvider } from "@/components/mobile-nav-context";
import { PwaRegister } from "@/components/pwa-register";
import { getHabitsWithChecks } from "@/lib/habits";
import { currentStreak, weekKeys } from "@/lib/stats";

export const metadata: Metadata = {
  title: "Hábito — Panel",
  description: "Seguimiento de hábitos",
  manifest: "/manifest.webmanifest",
  appleWebApp: {
    capable: true,
    statusBarStyle: "default",
    title: "Hábito",
  },
  icons: {
    icon: "/icons/icon-192.png",
    apple: "/icons/apple-touch-icon.png",
  },
};

export const viewport: Viewport = {
  themeColor: "#0A0A0A",
};

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const keys = weekKeys();
  const habits = await getHabitsWithChecks(keys);
  const streak = currentStreak(habits, keys);

  return (
    <html lang="es">
      <body className="font-sans antialiased">
        <PwaRegister />
        <MobileNavProvider>
          <div className="flex min-h-screen">
            <Sidebar streak={streak} />
            <main className="flex-1 min-w-0 w-full">{children}</main>
          </div>
        </MobileNavProvider>
      </body>
    </html>
  );
}
