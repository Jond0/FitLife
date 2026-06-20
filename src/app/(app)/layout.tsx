"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Home, Dumbbell, Utensils, ShoppingCart, User } from "lucide-react";
import { useProfileStore } from "@/store/useProfileStore";
import { useEffect } from "react";
import { Toaster } from "@/components/ui/sonner";

const navItems = [
  { href: "/dashboard", icon: Home, label: "Dashboard" },
  { href: "/sport", icon: Dumbbell, label: "Sport" },
  { href: "/nutrition", icon: Utensils, label: "Nutrition" },
  { href: "/courses", icon: ShoppingCart, label: "Courses" },
  { href: "/profil", icon: User, label: "Profil" },
];

export default function AppLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const profileId = useProfileStore((state) => state.profileId);

  useEffect(() => {
    if (!profileId) {
      router.push("/");
    }
  }, [profileId, router]);

  if (!profileId) return null; // Prevent hydration errors during redirect

  return (
    <div className="flex min-h-screen flex-col md:flex-row">
      {/* Sidebar Desktop */}
      <aside className="hidden w-64 flex-col border-r bg-card p-4 md:flex">
        <div className="mb-8 flex items-center gap-2 font-bold text-2xl text-primary">
          <Dumbbell className="h-8 w-8" />
          <span>FitLife</span>
        </div>
        <nav className="flex flex-1 flex-col gap-2">
          {navItems.map((item) => {
            const isActive = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center gap-3 rounded-lg px-4 py-3 text-sm font-medium transition-colors ${
                  isActive
                    ? "bg-primary text-primary-foreground"
                    : "text-muted-foreground hover:bg-muted"
                }`}
              >
                <item.icon className="h-5 w-5" />
                {item.label}
              </Link>
            );
          })}
        </nav>
        <div className="mt-auto pt-4 border-t">
          <button 
            onClick={() => {
              useProfileStore.getState().setProfileId(null);
              router.push("/");
            }}
            className="flex w-full items-center gap-3 rounded-lg px-4 py-3 text-sm font-medium text-muted-foreground hover:bg-muted transition-colors"
          >
            <User className="h-5 w-5" />
            Changer de profil
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 pb-16 md:pb-0 relative overflow-hidden h-screen overflow-y-auto">
        <div className="mx-auto max-w-5xl p-4 md:p-8">
          {children}
        </div>
      </main>

      {/* Bottom Nav Mobile */}
      <nav className="fixed bottom-0 z-50 flex w-full border-t bg-card md:hidden">
        {navItems.map((item) => {
          const isActive = pathname === item.href;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex flex-1 flex-col items-center justify-center gap-1 py-3 text-xs transition-colors ${
                isActive ? "text-primary font-medium" : "text-muted-foreground"
              }`}
            >
              <item.icon className={`h-5 w-5 ${isActive ? "text-primary" : ""}`} />
              {item.label}
            </Link>
          );
        })}
      </nav>
      <Toaster position="top-center" />
    </div>
  );
}
