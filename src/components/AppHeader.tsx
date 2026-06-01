"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Menu, NotebookPen, X, LogOut } from "lucide-react";
import { useState } from "react";
import { Wallet, BookOpen } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";

const navItems = [
  { href: "/expenses", label: "记账本", icon: Wallet },
  { href: "/diaries", label: "日记本", icon: BookOpen },
] as const;

export function AppHeader() {
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);
  const { user, signOut } = useAuth();
  const router = useRouter();

  const title =
    pathname.startsWith("/diaries") ? "日记本" : "记账本";

  async function handleSignOut() {
    setMenuOpen(false);
    await signOut();
    router.replace("/login");
  }

  return (
    <header className="sticky top-0 z-40 border-b border-border bg-card/95 backdrop-blur-md md:hidden">
      <div className="flex h-14 items-center justify-between px-4">
        <div className="flex items-center gap-2">
          <NotebookPen className="h-5 w-5 text-accent" aria-hidden />
          <h1 className="text-base font-semibold">{title}</h1>
        </div>
        <button
          type="button"
          className="rounded-lg p-2 text-foreground hover:bg-stone-100"
          onClick={() => setMenuOpen((o) => !o)}
          aria-expanded={menuOpen}
          aria-controls="mobile-menu"
          aria-label={menuOpen ? "关闭菜单" : "打开菜单"}
        >
          {menuOpen ? (
            <X className="h-5 w-5" aria-hidden />
          ) : (
            <Menu className="h-5 w-5" aria-hidden />
          )}
        </button>
      </div>

      {menuOpen && (
        <nav
          id="mobile-menu"
          className="border-t border-border bg-card px-2 py-2"
          aria-label="快捷菜单"
        >
          {navItems.map(({ href, label, icon: Icon }) => {
            const isActive =
              pathname === href || pathname.startsWith(`${href}/`);
            return (
              <Link
                key={href}
                href={href}
                onClick={() => setMenuOpen(false)}
                className={`flex items-center gap-3 rounded-lg px-3 py-3 text-sm font-medium ${
                  isActive
                    ? "bg-accent-soft text-accent"
                    : "text-foreground hover:bg-stone-50"
                }`}
              >
                <Icon className="h-5 w-5" aria-hidden />
                {label}
              </Link>
            );
          })}
          {user?.email && (
            <p className="px-3 py-2 text-xs text-muted truncate">{user.email}</p>
          )}
          <button
            type="button"
            onClick={handleSignOut}
            className="flex w-full items-center gap-3 rounded-lg px-3 py-3 text-sm font-medium text-rose-600 hover:bg-rose-50"
          >
            <LogOut className="h-5 w-5" aria-hidden />
            退出登录
          </button>
        </nav>
      )}
    </header>
  );
}
