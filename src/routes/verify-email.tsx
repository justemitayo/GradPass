import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { ArrowRight, CheckCircle2, Loader2, MailCheck, RefreshCw } from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { z } from "zod";

import { Backdrop } from "@/components/gradpass/backdrop";
import { Logo } from "@/components/gradpass/logo";
import { Button } from "@/components/ui/button";
import { InputOTP, InputOTPGroup, InputOTPSlot } from "@/components/ui/input-otp";
import { authApi, DEMO_VERIFICATION_CODE } from "@/lib/api-client";
import { student } from "@/lib/gradpass-data";
import { useAuthStore } from "@/stores/auth-store";

const title = "Verify email — GradPass";
const description = "Enter your 6-digit verification code to activate your student software pass.";

export const Route = createFileRoute("/verify-email")({
  validateSearch: z.object({
    email: z.string().optional(),
  }),
  head: () => ({
    meta: [
      { title },
      { name: "description", content: description },
      { property: "og:title", content: title },
      { property: "og:description", content: description },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: VerifyEmailPage,
});

function VerifyEmailPage() {
  const navigate = useNavigate();
  const { email: searchEmail } = Route.useSearch();
  const pendingEmail = useAuthStore((state) => state.pendingVerificationEmail);
  const user = useAuthStore((state) => state.user);
  const markEmailVerified = useAuthStore((state) => state.markEmailVerified);

  const targetEmail = searchEmail ?? pendingEmail ?? user?.email ?? student.email;
  const [code, setCode] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [resending, setResending] = useState(false);
  const [cooldown, setCooldown] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [verified, setVerified] = useState(false);

  useEffect(() => {
    if (cooldown <= 0) return;
    const timer = window.setInterval(() => {
      setCooldown((prev) => Math.max(0, prev - 1));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [cooldown]);

  async function handleVerify(e: React.FormEvent) {
    e.preventDefault();
    if (code.length < 6) {
      setError("Enter all 6 digits from your school email.");
      return;
    }
    setSubmitting(true);
    setError(null);
    try {
      await authApi.verifyEmail({ email: targetEmail, code });
      markEmailVerified();
      setVerified(true);
      toast.success("Email verified — your GradPass is active");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Invalid verification code.");
    } finally {
      setSubmitting(false);
    }
  }

  async function handleResend() {
    setResending(true);
    try {
      await authApi.resendVerification(targetEmail);
      setCooldown(30);
      toast.success("New verification code sent", {
        description: `Preview code: ${DEMO_VERIFICATION_CODE}`,
      });
    } finally {
      setResending(false);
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
            <Link to="/login">Back to sign in</Link>
          </Button>
        </div>
      </header>

      <main className="mx-auto flex w-full max-w-md flex-1 flex-col justify-center px-4 py-12">
        <div className="glass glass-sheen animate-rise rounded-[2rem] p-7 text-center sm:p-9">
          {verified ? (
            <>
              <span className="mx-auto inline-flex size-14 items-center justify-center rounded-2xl bg-open text-open-foreground">
                <CheckCircle2 className="size-7" />
              </span>
              <h1 className="mt-4 text-3xl font-semibold">You're verified</h1>
              <p className="mt-2 text-sm text-muted-foreground">
                <strong>{targetEmail}</strong> is confirmed. Your full software library and GradPass
                ID are ready.
              </p>
              <Button
                variant="glow"
                size="pill"
                className="mt-6 h-11 w-full text-base"
                onClick={() => void navigate({ to: "/library" })}
              >
                Open the library <ArrowRight />
              </Button>
            </>
          ) : (
            <>
              <span className="glass-chip mx-auto inline-flex size-14 items-center justify-center rounded-2xl text-primary">
                <MailCheck className="size-7" />
              </span>
              <h1 className="mt-4 text-3xl font-semibold">Check your inbox</h1>
              <p className="mt-2 text-sm text-muted-foreground">
                We sent a 6-digit verification code to{" "}
                <strong className="text-foreground">{targetEmail}</strong>.
              </p>

              <form onSubmit={handleVerify} className="mt-6 space-y-5">
                <div className="flex justify-center">
                  <InputOTP maxLength={6} value={code} onChange={setCode}>
                    <InputOTPGroup>
                      <InputOTPSlot index={0} className="glass-chip size-11 text-base" />
                      <InputOTPSlot index={1} className="glass-chip size-11 text-base" />
                      <InputOTPSlot index={2} className="glass-chip size-11 text-base" />
                      <InputOTPSlot index={3} className="glass-chip size-11 text-base" />
                      <InputOTPSlot index={4} className="glass-chip size-11 text-base" />
                      <InputOTPSlot index={5} className="glass-chip size-11 text-base" />
                    </InputOTPGroup>
                  </InputOTP>
                </div>

                {error ? (
                  <p
                    role="alert"
                    className="rounded-2xl border border-destructive/30 bg-destructive/10 px-4 py-2.5 text-sm text-destructive"
                  >
                    {error}
                  </p>
                ) : null}

                <Button
                  type="submit"
                  variant="glow"
                  size="pill"
                  className="h-11 w-full text-base"
                  disabled={submitting}
                >
                  {submitting ? (
                    <>
                      <Loader2 className="animate-spin" /> Verifying…
                    </>
                  ) : (
                    <>
                      Verify email <ArrowRight />
                    </>
                  )}
                </Button>
              </form>

              <div className="mt-5 flex flex-col items-center gap-2 text-sm text-muted-foreground">
                <button
                  type="button"
                  disabled={cooldown > 0 || resending}
                  onClick={() => void handleResend()}
                  className="inline-flex cursor-pointer items-center gap-1.5 font-medium text-primary hover:underline disabled:cursor-not-allowed disabled:opacity-50"
                >
                  <RefreshCw className="size-3.5" />
                  {cooldown > 0 ? `Resend code in ${cooldown}s` : "Resend verification code"}
                </button>
                <p className="text-xs">
                  Preview code:{" "}
                  <button
                    type="button"
                    onClick={() => setCode(DEMO_VERIFICATION_CODE)}
                    className="cursor-pointer font-mono font-semibold text-foreground underline underline-offset-2"
                  >
                    {DEMO_VERIFICATION_CODE}
                  </button>
                </p>
              </div>
            </>
          )}
        </div>
      </main>
    </div>
  );
}
