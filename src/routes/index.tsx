import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import {
  ArrowRight,
  BarChart3,
  BookOpenCheck,
  FolderHeart,
  IdCard,
  LayoutGrid,
  LifeBuoy,
  MessageSquarePlus,
  MonitorPlay,
  ShieldCheck,
} from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

import { Backdrop } from "@/components/gradpass/backdrop";
import { Footer } from "@/components/gradpass/footer";
import { JsonLd } from "@/components/gradpass/json-ld";
import { Logo } from "@/components/gradpass/logo";
import { LicenseBadge, ToolIcon } from "@/components/gradpass/tool-bits";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { authApi } from "@/lib/api-client";
import { student, tools } from "@/lib/gradpass-data";
import { buildWebAppJsonLd } from "@/lib/seo";
import { useAuthStore } from "@/stores/auth-store";

const title = "GradPass — One login, every licensed software";
const description =
  "Sign in once with your school email and open AutoCAD, MATLAB, ArcGIS and more in your browser — legitimately, through licenses your school already owns.";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title },
      { name: "description", content: description },
      { property: "og:title", content: title },
      { property: "og:description", content: description },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

const features = [
  {
    icon: LayoutGrid,
    title: "One software library",
    text: "Every tool you're entitled to, clearly tagged as school-licensed or free and open-source.",
  },
  {
    icon: MonitorPlay,
    title: "Launch in the browser",
    text: "No installers, no license keys, no hunting for a cracked copy the night before a deadline.",
  },
  {
    icon: IdCard,
    title: "A school identity that travels",
    text: "Use the same verified login for research databases and academic portals that ask for a student email.",
  },
  {
    icon: FolderHeart,
    title: "Work that saves itself",
    text: "Each session saves into a project folder tied to your course and assignment.",
  },
  {
    icon: LifeBuoy,
    title: "Help inside the tool",
    text: "Short guides sit beside your work, because access is only half the problem.",
  },
  {
    icon: MessageSquarePlus,
    title: "Ask for what's missing",
    text: "Request a tool and let your department see real demand before it buys.",
  },
];

function Index() {
  const navigate = useNavigate();
  const setSession = useAuthStore((state) => state.setSession);
  const [email, setEmail] = useState(student.email);
  const [loading, setLoading] = useState(false);
  const showcase = tools.slice(0, 6);

  async function handleQuickSignIn(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    try {
      const response = await authApi.login({ email, password: "password123" });
      setSession(response.user, response.token);
      toast.success(`Signed in as ${response.user.firstName}`);
      void navigate({ to: "/library" });
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not sign in.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="relative min-h-screen">
      <JsonLd data={buildWebAppJsonLd()} />
      <Backdrop />

      <header className="mx-auto flex max-w-6xl items-center justify-between px-4 pt-5">
        <div className="glass flex w-full items-center justify-between rounded-full py-2 pl-3 pr-2">
          <Logo />
          <nav className="flex items-center gap-1">
            <Button asChild variant="ghost" className="hidden rounded-full sm:inline-flex">
              <a href="#how">How it works</a>
            </Button>
            <Button asChild variant="ghost" className="hidden rounded-full sm:inline-flex">
              <a href="#departments">For departments</a>
            </Button>
            <Button asChild variant="ghost" className="hidden rounded-full md:inline-flex">
              <Link to="/login">Sign in</Link>
            </Button>
            <Button asChild variant="glow">
              <Link to="/library">Open the library</Link>
            </Button>
          </nav>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4">
        <section className="grid items-center gap-10 py-14 lg:grid-cols-[1.15fr_1fr] lg:py-24">
          <div className="animate-rise">
            <span className="glass-chip inline-flex items-center gap-2 rounded-full px-3 py-1.5 text-xs font-semibold">
              <ShieldCheck className="size-4 text-primary" />
              Licenses your school already owns
            </span>
            <h1 className="mt-5 text-5xl font-semibold leading-[1.02] text-balance sm:text-6xl lg:text-7xl">
              One login.
              <br />
              <span className="bg-linear-to-r from-primary to-primary-glow bg-clip-text text-transparent">
                Every licensed tool.
              </span>
            </h1>
            <p className="mt-5 max-w-xl text-lg text-muted-foreground">
              GradPass puts AutoCAD, MATLAB, ArcGIS and the rest of your coursework software behind
              a single school sign-in — opened in your browser, saved to your course folder, and
              completely legitimate.
            </p>

            <ul className="mt-8 flex flex-wrap gap-3">
              {showcase.map((tool) => (
                <li key={tool.id}>
                  <Link
                    to="/tools/$toolId"
                    params={{ toolId: tool.id }}
                    className="glass-chip flex items-center gap-2 rounded-full py-1.5 pl-1.5 pr-4 transition-transform hover:-translate-y-0.5"
                  >
                    <ToolIcon tool={tool} size="sm" className="size-8 rounded-full text-xs" />
                    <span className="text-sm font-medium">{tool.name}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="animate-rise [animation-delay:120ms]">
            <form
              className="glass glass-sheen rounded-[2rem] p-7 sm:p-9"
              onSubmit={handleQuickSignIn}
            >
              <h2 className="text-2xl font-semibold">Sign in with your school email</h2>
              <p className="mt-2 text-sm text-muted-foreground">
                We check it against your school's records once. After that, everything opens.
              </p>
              <div className="mt-6 space-y-2">
                <Label htmlFor="email">School email</Label>
                <Input
                  id="email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="glass-chip h-12 rounded-2xl px-4 text-base"
                />
              </div>
              <Button
                type="submit"
                variant="glow"
                size="pill"
                className="mt-5 h-12 w-full text-base"
                disabled={loading}
              >
                {loading ? "Opening library…" : "Continue"}
                <ArrowRight />
              </Button>
              <div className="mt-4 flex flex-wrap items-center justify-between gap-2 text-xs text-muted-foreground">
                <Link to="/register" className="font-semibold text-primary hover:underline">
                  New student? Register
                </Link>
                <Link to="/login" className="hover:text-foreground hover:underline">
                  Use password sign-in
                </Link>
              </div>
              <div className="mt-5 flex flex-wrap gap-2">
                <LicenseBadge license="licensed" />
                <LicenseBadge license="open" />
              </div>
              <p className="mt-4 text-xs text-muted-foreground">
                Design preview: this opens a sample student account stored locally in your browser.
              </p>
            </form>
          </div>
        </section>

        <section id="how" className="scroll-mt-10 py-10">
          <div className="glass rounded-[2rem] p-7 sm:p-10">
            <div className="grid gap-8 lg:grid-cols-[1fr_1.4fr]">
              <div>
                <p className="text-sm font-semibold text-primary">The problem</p>
                <h2 className="mt-2 text-3xl font-semibold text-balance sm:text-4xl">
                  The software exists. Getting to it is the hard part.
                </h2>
              </div>
              <p className="text-lg text-muted-foreground">
                Coursework needs paid tools most students can't afford, so they reach for cracked
                copies — and the viruses, crashes and zero support that come with them. Meanwhile
                the department already holds the licenses. They're just scattered, inconsistent and
                hard to reach. GradPass gathers them behind one door.
              </p>
            </div>
          </div>

          <ul className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {features.map((f) => (
              <li
                key={f.title}
                className="glass rounded-3xl p-6 transition-transform hover:-translate-y-1"
              >
                <span className="glass-chip inline-flex size-11 items-center justify-center rounded-2xl text-primary">
                  <f.icon className="size-5" />
                </span>
                <h3 className="mt-4 text-xl font-semibold">{f.title}</h3>
                <p className="mt-2 text-sm text-muted-foreground">{f.text}</p>
              </li>
            ))}
          </ul>
        </section>

        <section id="departments" className="scroll-mt-10 py-10">
          <div className="glass glass-sheen grid gap-8 rounded-[2rem] p-7 sm:p-10 lg:grid-cols-2">
            <div>
              <p className="text-sm font-semibold text-primary">For departments</p>
              <h2 className="mt-2 text-3xl font-semibold text-balance sm:text-4xl">
                See which licenses are actually being used.
              </h2>
              <p className="mt-4 text-muted-foreground">
                A simple view of who opened which software and when — enough to plan renewals, spot
                unused seats and even check participation in group assignments.
              </p>
              <Button asChild variant="glass" size="pill" className="mt-6">
                <Link to="/admin">
                  <BarChart3 />
                  Preview the admin view
                </Link>
              </Button>
            </div>
            <ul className="grid content-center gap-3">
              {[
                { icon: BarChart3, text: "Usage by tool, course and week" },
                { icon: BookOpenCheck, text: "Group participation at a glance" },
                { icon: MessageSquarePlus, text: "Student requests ranked by demand" },
              ].map((row) => (
                <li
                  key={row.text}
                  className="glass-chip flex items-center gap-3 rounded-2xl px-4 py-3.5"
                >
                  <row.icon className="size-5 shrink-0 text-primary" />
                  <span className="font-medium">{row.text}</span>
                </li>
              ))}
            </ul>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
