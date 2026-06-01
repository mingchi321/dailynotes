"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { BookOpen, LogOut, Wallet, NotebookPen } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";

const navItems = [
  {
    href: "/expenses",
    label: "记账本",
    icon: Wallet,
    description: "收支记录",
  },
  {
    href: "/diaries",
    label: "日记本",
    icon: BookOpen,
    description: "每日随笔",
  },
] as const;

function NavLink({
  href,
  label,
  icon: Icon,
  description,
  variant,
}: {
  href: string;
  label: string;
  icon: typeof Wallet;
  description: string;
  variant: "sidebar" | "bottom";
}) {
  const pathname = usePathname();
  const isActive = pathname === href || pathname.startsWith(`${href}/`);

  if (variant === "bottom") {
    return (
      <Link
        href={href}
        className={`flex flex-1 flex-col items-center gap-1 py-2 text-xs font-medium transition-colors ${
          isActive ? "text-accent" : "text-muted"
        }`}
        aria-current={isActive ? "page" : undefined}
      >
        <Icon
          className={`h-6 w-6 ${isActive ? "stroke-[2.5px]" : "stroke-2"}`}
          aria-hidden
        />
        <span>{label}</span>
      </Link>
    );
  }

  return (
    <Link
      href={href}
      className={`flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors ${
        isActive
          ? "bg-white/15 text-white"
          : "text-stone-300 hover:bg-white/10 hover:text-white"
      }`}
      aria-current={isActive ? "page" : undefined}
    >
      <Icon className="h-5 w-5 shrink-0" aria-hidden />
      <span className="flex flex-col">
        <span>{label}</span>
        <span className="text-xs font-normal text-stone-400">{description}</span>
      </span>
    </Link>
  );
}

export function AppNavigation() {
  const { user, signOut } = useAuth();
  const router = useRouter();

  async function handleSignOut() {
    await signOut();
    router.replace("/login");
  }

  return (
    <>
      {/* Desktop: left sidebar */}
      <aside className="hidden md:flex md:w-56 md:shrink-0 md:flex-col md:border-r md:border-border md:bg-sidebar">
        <div className="flex items-center gap-2 border-b border-white/10 px-4 py-5">
          <NotebookPen className="h-6 w-6 text-accent-soft" aria-hidden />
          <span className="text-lg font-semibold text-white">Daily Notes</span>
        </div>
        <nav className="flex flex-1 flex-col gap-1 p-3" aria-label="主导航">
          {navItems.map((item) => (
            <NavLink key={item.href} {...item} variant="sidebar" />
          ))}
        </nav>
        <div className="border-t border-white/10 p-3">
          {user?.email && (
            <p className="mb-2 truncate px-1 text-xs text-stone-400" title={user.email}>
              {user.email}
            </p>
          )}
          <button
            type="button"
            onClick={handleSignOut}
            className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm text-stone-400 transition-colors hover:bg-white/10 hover:text-white"
          >
            <LogOut className="h-4 w-4" aria-hidden />
            退出登录
          </button>
        </div>
      </aside>

      {/* Mobile: bottom tab bar */}
      <nav
        className="fixed inset-x-0 bottom-0 z-50 flex border-t border-border bg-card/95 backdrop-blur-md md:hidden"
        aria-label="主导航"
        style={{ paddingBottom: "env(safe-area-inset-bottom, 0px)" }}
      >
        {navItems.map((item) => (
          <NavLink key={item.href} {...item} variant="bottom" />
        ))}
      </nav>
    </>
  );
}
