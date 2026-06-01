import { AuthGuard } from "@/components/AuthGuard";
import { AppNavigation } from "@/components/AppNavigation";
import { AppHeader } from "@/components/AppHeader";

export default function AppShellLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <AuthGuard>
      <div className="flex min-h-dvh">
        <AppNavigation />
        <div className="flex min-h-dvh flex-1 flex-col">
          <AppHeader />
          <main className="flex-1 overflow-auto pb-[calc(4.5rem+env(safe-area-inset-bottom,0px))] md:pb-0">
            {children}
          </main>
        </div>
      </div>
    </AuthGuard>
  );
}
