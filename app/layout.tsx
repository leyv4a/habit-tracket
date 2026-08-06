import type { Metadata } from "next";
import "./globals.css";
import { Sidebar } from "@/components/sidebar";
import { MobileNavProvider } from "@/components/mobile-nav-context";
import { getHabitsWithChecks } from "@/lib/habits";
import { currentStreak, weekKeys } from "@/lib/stats";

export const metadata: Metadata = {
  title: "Hábito — Panel",
  description: "Seguimiento de hábitos",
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
