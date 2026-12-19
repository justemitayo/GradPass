import { Link } from "@tanstack/react-router";

import { Logo } from "@/components/gradpass/logo";

export function Footer() {
  return (
    <footer className="mx-auto mt-16 max-w-6xl px-4 pb-28 pt-8 md:pb-10">
      <div className="glass flex flex-col gap-6 rounded-[2rem] p-6 sm:flex-row sm:items-center sm:justify-between">
        <div className="space-y-1.5">
          <Logo />
          <p className="text-sm text-muted-foreground">
            One clean, legitimate point of access to your university's software licenses.
          </p>
        </div>

        <nav
          aria-label="Footer"
          className="flex flex-wrap gap-x-5 gap-y-2 text-sm text-muted-foreground"
        >
          <Link to="/library" className="transition-colors hover:text-foreground">
            Library
          </Link>
          <Link to="/projects" className="transition-colors hover:text-foreground">
            Projects
          </Link>
          <Link to="/workspace" className="transition-colors hover:text-foreground">
            Queue
          </Link>
          <Link to="/requests" className="transition-colors hover:text-foreground">
            Requests
          </Link>
          <Link to="/identity" className="transition-colors hover:text-foreground">
            My ID
          </Link>
          <Link to="/login" className="transition-colors hover:text-foreground">
            Sign in
          </Link>
        </nav>
      </div>
    </footer>
  );
}
