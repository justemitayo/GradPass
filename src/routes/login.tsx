import { zodResolver } from "@hookform/resolvers/zod";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { ArrowRight, Eye, EyeOff, Loader2, ShieldCheck } from "lucide-react";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";

import { Backdrop } from "@/components/gradpass/backdrop";
import { Logo } from "@/components/gradpass/logo";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { authApi } from "@/lib/api-client";
import { student } from "@/lib/gradpass-data";
import { useAuthStore } from "@/stores/auth-store";

const title = "Sign in — GradPass";
const description =
  "Sign in with your verified school email to open licensed software in your browser.";

const loginSchema = z.object({
  email: z.string().email("Enter a valid school email address."),
  password: z.string().min(6, "Password must be at least 6 characters."),
});

type LoginFormValues = z.infer<typeof loginSchema>;

export const Route = createFileRoute("/login")({
  validateSearch: z.object({
    redirect: z.string().optional(),
  }),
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
  component: LoginPage,
});

function LoginPage() {
  const navigate = useNavigate();
  const { redirect } = Route.useSearch();
  const setSession = useAuthStore((state) => state.setSession);
  const [showPassword, setShowPassword] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  const form = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: student.email,
      password: "password123",
    },
  });

  async function onSubmit(values: LoginFormValues) {
    setSubmitError(null);
    try {
      const response = await authApi.login(values);
      setSession(response.user, response.token);
      toast.success(`Welcome back, ${response.user.firstName}`);
      const target = redirect && redirect.startsWith("/") ? redirect : "/library";
      void navigate({ to: target });
    } catch (error) {
      setSubmitError(
        error instanceof Error ? error.message : "Could not sign you in. Please try again.",
      );
    }
  }

  return (
    <div className="relative flex min-h-screen flex-col">
      <Backdrop />

      <header className="mx-auto flex w-full max-w-6xl items-center justify-between px-4 pt-5">
        <div className="glass flex w-full items-center justify-between rounded-full py-2 pl-3 pr-2">
          <Link to="/" aria-label="GradPass home">
            <Logo />
          </Link>
          <Button asChild variant="glass" size="sm" className="rounded-full px-4">
            <Link to="/register">Create account</Link>
          </Button>
        </div>
      </header>

      <main className="mx-auto flex w-full max-w-md flex-1 flex-col justify-center px-4 py-12">
        <div className="glass glass-sheen animate-rise rounded-[2rem] p-7 sm:p-9">
          <span className="glass-chip inline-flex items-center gap-2 rounded-full px-3 py-1 text-xs font-semibold">
            <ShieldCheck className="size-3.5 text-primary" />
            Verified school login
          </span>
          <h1 className="mt-4 text-3xl font-semibold tracking-tight">Sign in to GradPass</h1>
          <p className="mt-2 text-sm text-muted-foreground">
            Use your university email to open your library, project folders, and student ID.
          </p>

          <form onSubmit={form.handleSubmit(onSubmit)} className="mt-6 space-y-4" noValidate>
            <div className="space-y-2">
              <Label htmlFor="login-email">School email</Label>
              <Input
                id="login-email"
                type="email"
                autoComplete="email"
                className="glass-chip h-11 rounded-2xl px-4"
                {...form.register("email")}
              />
              {form.formState.errors.email ? (
                <p className="text-xs font-medium text-destructive">
                  {form.formState.errors.email.message}
                </p>
              ) : null}
            </div>

            <div className="space-y-2">
              <Label htmlFor="login-password">Password</Label>
              <div className="relative">
                <Input
                  id="login-password"
                  type={showPassword ? "text" : "password"}
                  autoComplete="current-password"
                  className="glass-chip h-11 rounded-2xl px-4 pr-11"
                  {...form.register("password")}
                />
                <button
                  type="button"
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  onClick={() => setShowPassword((prev) => !prev)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 cursor-pointer text-muted-foreground hover:text-foreground"
                >
                  {showPassword ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
                </button>
              </div>
              {form.formState.errors.password ? (
                <p className="text-xs font-medium text-destructive">
                  {form.formState.errors.password.message}
                </p>
              ) : null}
            </div>

            {submitError ? (
              <p
                role="alert"
                className="rounded-2xl border border-destructive/30 bg-destructive/10 px-4 py-2.5 text-sm text-destructive"
              >
                {submitError}
              </p>
            ) : null}

            <Button
              type="submit"
              variant="glow"
              size="pill"
              className="h-11 w-full text-base"
              disabled={form.formState.isSubmitting}
            >
              {form.formState.isSubmitting ? (
                <>
                  <Loader2 className="animate-spin" /> Signing in…
                </>
              ) : (
                <>
                  Sign in <ArrowRight />
                </>
              )}
            </Button>
          </form>

          <p className="mt-6 text-center text-sm text-muted-foreground">
            New to GradPass?{" "}
            <Link to="/register" className="font-semibold text-primary hover:underline">
              Verify your student account
            </Link>
          </p>
          <p className="mt-3 text-center text-xs text-muted-foreground">
            Preview mode: demo credentials are pre-filled and stored only in your browser.
          </p>
        </div>
      </main>
    </div>
  );
}
