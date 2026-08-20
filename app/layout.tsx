import type { Metadata, Viewport } from "next";
import "./globals.css";
import { Sidebar } from "@/components/sidebar";
import { MobileNavProvider } from "@/components/mobile-nav-context";
import { PwaRegister } from "@/components/pwa-register";
import { getHabitsWithChecks } from "@/lib/habits";
import { currentStreak, weekKeys } from "@/lib/stats";

export const metadata: Metadata = {
  title: "Evoluciona — Panel",
  description: "Mejora, mide y transforma diferentes áreas de tu vida",
  manifest: "/manifest.webmanifest",
  appleWebApp: {
    capable: true,
    statusBarStyle: "default",
    title: "Evoluciona",
  },
  icons: {
    icon: "/icons/icon-192.png",
    apple: "/icons/apple-touch-icon.png",
  },
};

export const viewport: Viewport = {
  themeColor: "#183B32",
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
