import { createFileRoute, Link, Outlet, useNavigate } from "@tanstack/react-router";
import {
  BarChart3,
  FolderOpen,
  IdCard,
  Layers,
  LayoutGrid,
  LogOut,
  MessageSquarePlus,
  Search,
} from "lucide-react";
import { toast } from "sonner";

import { Backdrop } from "@/components/gradpass/backdrop";
import { Footer } from "@/components/gradpass/footer";
import { Logo, LogoMark } from "@/components/gradpass/logo";
import { SearchModal } from "@/components/gradpass/search-modal";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { student } from "@/lib/gradpass-data";
import { useAuthStore } from "@/stores/auth-store";
import { useUiStore } from "@/stores/ui-store";
import { selectTotalItems, useWorkspaceStore } from "@/stores/workspace-store";

export const Route = createFileRoute("/_portal")({
  component: PortalLayout,
});

const nav = [
  { to: "/library", label: "Library", icon: LayoutGrid },
  { to: "/projects", label: "Projects", icon: FolderOpen },
  { to: "/requests", label: "Requests", icon: MessageSquarePlus },
  { to: "/identity", label: "My ID", icon: IdCard },
  { to: "/admin", label: "Admin", icon: BarChart3 },
] as const;

function PortalLayout() {
  const navigate = useNavigate();
  const user = useAuthStore((state) => state.user) ?? student;
  const clearSession = useAuthStore((state) => state.clearSession);
  const setSearchOpen = useUiStore((state) => state.setSearchOpen);
  const queueCount = useWorkspaceStore(selectTotalItems);

  function handleSignOut() {
    clearSession();
    toast.success("Signed out");
    void navigate({ to: "/login" });
  }

  return (
    <div className="relative flex min-h-screen flex-col">
      <Backdrop />

      <header className="sticky top-0 z-40 px-4 pt-4">
        <div className="glass mx-auto flex max-w-6xl items-center gap-2 rounded-full py-2 pl-3 pr-2">
          <Link to="/library" aria-label="GradPass library" className="shrink-0">
            <Logo className="hidden sm:inline-flex" />
            <LogoMark className="sm:hidden" />
          </Link>

          <nav aria-label="Main" className="mx-auto hidden items-center gap-1 lg:flex">
            {nav.map((item) => (
              <Link
                key={item.to}
                to={item.to}
                className="inline-flex items-center gap-2 rounded-full px-3.5 py-2 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground data-[status=active]:bg-glass-strong data-[status=active]:text-foreground data-[status=active]:shadow-glass"
              >
                <item.icon className="size-4" />
                {item.label}
              </Link>
            ))}
          </nav>

          <div className="ml-auto flex items-center gap-1.5 lg:ml-0">
            <Button
              type="button"
              variant="glass"
              size="sm"
              className="h-9 gap-2 rounded-full px-3 text-muted-foreground"
              aria-label="Open search"
              onClick={() => setSearchOpen(true)}
            >
              <Search className="size-4" />
              <span className="hidden xl:inline">Search…</span>
              <kbd className="hidden rounded bg-background/60 px-1.5 py-0.5 text-[10px] font-semibold xl:inline">
                ⌘K
              </kbd>
            </Button>

            <Button
              asChild
              variant="glass"
              size="sm"
              className="relative h-9 gap-1.5 rounded-full px-3"
              aria-label={`Session queue (${queueCount} items)`}
            >
              <Link to="/workspace">
                <Layers className="size-4" />
                <span className="hidden sm:inline">Queue</span>
                {queueCount > 0 ? (
                  <span className="inline-flex min-w-5 items-center justify-center rounded-full bg-primary px-1.5 py-0.5 text-[10px] font-bold text-primary-foreground shadow-glow">
                    {queueCount}
                  </span>
                ) : null}
              </Link>
            </Button>

            <DropdownMenu>
              <DropdownMenuTrigger className="glass-chip flex cursor-pointer items-center gap-2 rounded-full py-1 pl-1 pr-3 outline-hidden focus-visible:ring-2 focus-visible:ring-ring">
                <span className="inline-flex size-8 items-center justify-center rounded-full bg-linear-to-br from-primary-glow to-primary text-xs font-bold text-primary-foreground">
                  {user.initials}
                </span>
                <span className="hidden text-sm font-medium sm:inline">{user.firstName}</span>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-64 rounded-2xl">
                <DropdownMenuLabel>
                  <span className="block">{user.name}</span>
                  <span className="block truncate text-xs font-normal text-muted-foreground">
                    {user.email}
                  </span>
                </DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem asChild>
                  <Link to="/workspace">
                    <Layers /> Session queue ({queueCount})
                  </Link>
                </DropdownMenuItem>
                <DropdownMenuItem asChild>
                  <Link to="/identity">
                    <IdCard /> My GradPass ID
                  </Link>
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem onSelect={handleSignOut}>
                  <LogOut /> Sign out
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>
      </header>

      <main className="mx-auto w-full max-w-6xl flex-1 px-4 pb-8 pt-10">
        <Outlet />
      </main>

      <Footer />

      <SearchModal />

      <nav
        aria-label="Main"
        className="glass-strong fixed inset-x-4 bottom-4 z-40 flex items-center justify-between rounded-full p-1.5 lg:hidden"
      >
        {nav.map((item) => (
          <Link
            key={item.to}
            to={item.to}
            className="flex min-w-0 flex-1 flex-col items-center gap-0.5 rounded-full py-2 text-[11px] font-medium text-muted-foreground data-[status=active]:bg-accent data-[status=active]:text-accent-foreground"
          >
            <item.icon className="size-5" />
            {item.label}
          </Link>
        ))}
      </nav>
    </div>
  );
}
