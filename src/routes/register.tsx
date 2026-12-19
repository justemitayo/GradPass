import { zodResolver } from "@hookform/resolvers/zod";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { ArrowRight, GraduationCap, Loader2 } from "lucide-react";
import { useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";

import { Backdrop } from "@/components/gradpass/backdrop";
import { Logo } from "@/components/gradpass/logo";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { authApi } from "@/lib/api-client";
import { departments, levels } from "@/lib/gradpass-data";
import { useAuthStore } from "@/stores/auth-store";

const title = "Create account — GradPass";
const description =
  "Register with your university email to verify your enrollment and unlock licensed coursework software.";

const registerSchema = z
  .object({
    name: z.string().trim().min(2, "Enter your full name."),
    email: z.string().trim().email("Enter a valid school email address."),
    department: z.string().min(1, "Select your department."),
    level: z.string().min(1, "Select your level."),
    password: z.string().min(6, "Password must be at least 6 characters."),
    confirmPassword: z.string().min(6, "Confirm your password."),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords do not match.",
    path: ["confirmPassword"],
  });

type RegisterFormValues = z.infer<typeof registerSchema>;

export const Route = createFileRoute("/register")({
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
  component: RegisterPage,
});

function RegisterPage() {
  const navigate = useNavigate();
  const setSession = useAuthStore((state) => state.setSession);
  const [submitError, setSubmitError] = useState<string | null>(null);

  const form = useForm<RegisterFormValues>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      name: "",
      email: "",
      department: "Civil Engineering",
      level: "300 Level",
      password: "",
      confirmPassword: "",
    },
  });

  async function onSubmit(values: RegisterFormValues) {
    setSubmitError(null);
    try {
      const response = await authApi.register({
        name: values.name,
        email: values.email,
        department: values.department,
        level: values.level,
        password: values.password,
      });
      setSession(response.user, response.token);
      toast.success("Account created — verify your email to finish");
      void navigate({
        to: "/verify-email",
        search: { email: response.user.email },
      });
    } catch (error) {
      setSubmitError(error instanceof Error ? error.message : "Could not create your account.");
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
            <Link to="/login">Sign in</Link>
          </Button>
        </div>
      </header>

      <main className="mx-auto flex w-full max-w-lg flex-1 flex-col justify-center px-4 py-12">
        <div className="glass glass-sheen animate-rise rounded-[2rem] p-7 sm:p-9">
          <span className="glass-chip inline-flex items-center gap-2 rounded-full px-3 py-1 text-xs font-semibold">
            <GraduationCap className="size-3.5 text-primary" />
            Student verification
          </span>
          <h1 className="mt-4 text-3xl font-semibold tracking-tight">Create your GradPass</h1>
          <p className="mt-2 text-sm text-muted-foreground">
            We send a one-time code to confirm your school email, then every licensed tool opens.
          </p>

          <form onSubmit={form.handleSubmit(onSubmit)} className="mt-6 space-y-4" noValidate>
            <div className="space-y-2">
              <Label htmlFor="reg-name">Full name</Label>
              <Input
                id="reg-name"
                placeholder="e.g. Amara Nwosu"
                className="glass-chip h-11 rounded-2xl px-4"
                {...form.register("name")}
              />
              {form.formState.errors.name ? (
                <p className="text-xs font-medium text-destructive">
                  {form.formState.errors.name.message}
                </p>
              ) : null}
            </div>

            <div className="space-y-2">
              <Label htmlFor="reg-email">School email</Label>
              <Input
                id="reg-email"
                type="email"
                placeholder="you@stu.futa.edu"
                className="glass-chip h-11 rounded-2xl px-4"
                {...form.register("email")}
              />
              {form.formState.errors.email ? (
                <p className="text-xs font-medium text-destructive">
                  {form.formState.errors.email.message}
                </p>
              ) : null}
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="reg-department">Department</Label>
                <Controller
                  control={form.control}
                  name="department"
                  render={({ field }) => (
                    <Select value={field.value} onValueChange={field.onChange}>
                      <SelectTrigger
                        id="reg-department"
                        className="glass-chip h-11 rounded-2xl px-4"
                      >
                        <SelectValue placeholder="Choose department" />
                      </SelectTrigger>
                      <SelectContent className="rounded-2xl">
                        {departments.map((dept) => (
                          <SelectItem key={dept} value={dept}>
                            {dept}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  )}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="reg-level">Level</Label>
                <Controller
                  control={form.control}
                  name="level"
                  render={({ field }) => (
                    <Select value={field.value} onValueChange={field.onChange}>
                      <SelectTrigger id="reg-level" className="glass-chip h-11 rounded-2xl px-4">
                        <SelectValue placeholder="Choose level" />
                      </SelectTrigger>
                      <SelectContent className="rounded-2xl">
                        {levels.map((lvl) => (
                          <SelectItem key={lvl} value={lvl}>
                            {lvl}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  )}
                />
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="reg-password">Password</Label>
                <Input
                  id="reg-password"
                  type="password"
                  autoComplete="new-password"
                  className="glass-chip h-11 rounded-2xl px-4"
                  {...form.register("password")}
                />
                {form.formState.errors.password ? (
                  <p className="text-xs font-medium text-destructive">
                    {form.formState.errors.password.message}
                  </p>
                ) : null}
              </div>

              <div className="space-y-2">
                <Label htmlFor="reg-confirm">Confirm password</Label>
                <Input
                  id="reg-confirm"
                  type="password"
                  autoComplete="new-password"
                  className="glass-chip h-11 rounded-2xl px-4"
                  {...form.register("confirmPassword")}
                />
                {form.formState.errors.confirmPassword ? (
                  <p className="text-xs font-medium text-destructive">
                    {form.formState.errors.confirmPassword.message}
                  </p>
                ) : null}
              </div>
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
                  <Loader2 className="animate-spin" /> Creating account…
                </>
              ) : (
                <>
                  Continue to verification <ArrowRight />
                </>
              )}
            </Button>
          </form>

          <p className="mt-6 text-center text-sm text-muted-foreground">
            Already have an account?{" "}
            <Link to="/login" className="font-semibold text-primary hover:underline">
              Sign in
            </Link>
          </p>
        </div>
      </main>
    </div>
  );
}
