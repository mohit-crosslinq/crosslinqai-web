"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { motion } from "framer-motion";
import {
  Building2,
  User,
  Mail,
  Loader2,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { apiSendOTP, apiSSOLogin } from "@/lib/api-client";
import { useAuthStore } from "@/stores/auth-store";

const signupSchema = z.object({
  company_name: z.string().min(1, "Company name is required"),
  name: z.string().min(1, "Full name is required"),
  email: z.string().email("Please enter a valid email address"),
  agreed: z.boolean().refine((v) => v === true, {
    message: "You must accept the terms",
  }),
});

type SignupForm = z.infer<typeof signupSchema>;

export default function SignupPage() {
  const router = useRouter();
  const setAuth = useAuthStore((s) => s.setAuth);
  const [isSending, setIsSending] = useState(false);
  const [isGoogleLoading, setIsGoogleLoading] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<SignupForm>({
    resolver: zodResolver(signupSchema),
  });

  const onSubmit = async (data: SignupForm) => {
    setIsSending(true);

    sessionStorage.setItem(
      "crosslinq_signup",
      JSON.stringify({
        email: data.email,
        company_name: data.company_name,
        name: data.name,
      })
    );

    await apiSendOTP(data.email);
    router.push(`/signup/verify?email=${encodeURIComponent(data.email)}`);
  };

  const handleGoogleSignup = async () => {
    setIsGoogleLoading(true);
    const res = await apiSSOLogin("google", "mock-code");
    setAuth(res.token, res.refresh_token, res.user, res.firm);
    router.push("/dashboard");
  };

  return (
    <div className="mx-auto mt-8 w-full max-w-[400px]">
      <motion.div
        initial={{ opacity: 0, scale: 0.97 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.35, ease: "easeOut" }}
        className="rounded-2xl border border-[var(--border)] bg-[var(--panel)] backdrop-blur-2xl p-8"
      >
        <div className="text-center mb-8">
          <h1 className="text-[22px] font-semibold tracking-tight text-[color:var(--foreground)] font-sans">
            Create your Crosslinq account
          </h1>
          <p className="mt-2 text-[13px] text-[color:var(--muted)]">
            Get started with a persistent control plane for all your AI usage
          </p>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div>
            <label
              htmlFor="company_name"
              className="block text-[12px] font-medium text-[color:var(--muted)] mb-1.5"
            >
              Company name
            </label>
            <div className="relative">
              <Building2
                size={14}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--muted)]"
              />
              <input
                id="company_name"
                type="text"
                placeholder="Acme Inc."
                {...register("company_name")}
                className={cn(
                  "w-full rounded-xl border bg-[var(--panel)] text-[13px] text-[var(--foreground)] placeholder:text-[var(--muted)] pl-9 pr-4 py-2.5",
                  "border-[var(--border)] focus:border-[var(--accent)] focus:ring-1 focus:ring-[var(--accent)]/30 outline-none transition-all duration-200 font-sans",
                  errors.company_name &&
                    "border-red-500/60 focus:border-red-500 focus:ring-red-500/20"
                )}
              />
            </div>
            {errors.company_name && (
              <p className="mt-1.5 text-[11px] text-red-500">
                {errors.company_name.message}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="name"
              className="block text-[12px] font-medium text-[color:var(--muted)] mb-1.5"
            >
              Full name
            </label>
            <div className="relative">
              <User
                size={14}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--muted)]"
              />
              <input
                id="name"
                type="text"
                placeholder="Jane Smith"
                {...register("name")}
                className={cn(
                  "w-full rounded-xl border bg-[var(--panel)] text-[13px] text-[var(--foreground)] placeholder:text-[var(--muted)] pl-9 pr-4 py-2.5",
                  "border-[var(--border)] focus:border-[var(--accent)] focus:ring-1 focus:ring-[var(--accent)]/30 outline-none transition-all duration-200 font-sans",
                  errors.name &&
                    "border-red-500/60 focus:border-red-500 focus:ring-red-500/20"
                )}
              />
            </div>
            {errors.name && (
              <p className="mt-1.5 text-[11px] text-red-500">
                {errors.name.message}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="email"
              className="block text-[12px] font-medium text-[color:var(--muted)] mb-1.5"
            >
              Email address
            </label>
            <div className="relative">
              <Mail
                size={14}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--muted)]"
              />
              <input
                id="email"
                type="email"
                autoComplete="email"
                placeholder="you@company.com"
                {...register("email")}
                className={cn(
                  "w-full rounded-xl border bg-[var(--panel)] text-[13px] text-[var(--foreground)] placeholder:text-[var(--muted)] pl-9 pr-4 py-2.5",
                  "border-[var(--border)] focus:border-[var(--accent)] focus:ring-1 focus:ring-[var(--accent)]/30 outline-none transition-all duration-200 font-sans",
                  errors.email &&
                    "border-red-500/60 focus:border-red-500 focus:ring-red-500/20"
                )}
              />
            </div>
            {errors.email && (
              <p className="mt-1.5 text-[11px] text-red-500">
                {errors.email.message}
              </p>
            )}
          </div>

          <label className="flex items-start gap-2.5 cursor-pointer py-1">
            <input
              type="checkbox"
              {...register("agreed")}
              className="mt-0.5 size-3.5 rounded border-[var(--border)] text-[var(--accent)] focus:ring-[var(--accent)]/30 accent-[var(--accent)]"
            />
            <span className="text-[12px] text-[color:var(--muted)] leading-relaxed">
              I agree to the{" "}
              <a
                href="#"
                className="text-[var(--accent)] hover:underline"
                onClick={(e) => e.preventDefault()}
              >
                Terms of Service
              </a>{" "}
              and{" "}
              <a
                href="#"
                className="text-[var(--accent)] hover:underline"
                onClick={(e) => e.preventDefault()}
              >
                Privacy Policy
              </a>
            </span>
          </label>
          {errors.agreed && (
            <p className="text-[11px] text-red-500 -mt-3">
              {errors.agreed.message}
            </p>
          )}

          <button
            type="submit"
            disabled={isSending}
            className="w-full rounded-xl bg-gradient-to-r from-[#3b82f6] to-[#6366f1] text-white text-[13px] font-medium py-2.5 shadow-md shadow-blue-500/20 hover:brightness-105 active:brightness-95 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 mt-2"
          >
            {isSending ? (
              <>
                <Loader2 size={14} className="animate-spin" />
                Sending verification...
              </>
            ) : (
              "Create Account"
            )}
          </button>
        </form>

        <div className="my-6 flex items-center gap-3">
          <div className="flex-1 h-px bg-[var(--border)]" />
          <span className="text-[11px] text-[color:var(--muted)] uppercase tracking-wider">
            Or continue with
          </span>
          <div className="flex-1 h-px bg-[var(--border)]" />
        </div>

        <button
          type="button"
          onClick={handleGoogleSignup}
          disabled={isGoogleLoading}
          className="w-full rounded-xl border border-[var(--border)] bg-[var(--panel)] text-[var(--foreground)] text-[13px] font-medium py-2.5 hover:bg-white/5 active:bg-white/10 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
        >
          {isGoogleLoading ? (
            <Loader2 size={14} className="animate-spin" />
          ) : (
            <svg className="size-4" viewBox="0 0 24 24">
              <path
                d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.1z"
                fill="#4285F4"
              />
              <path
                d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                fill="#34A853"
              />
              <path
                d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
                fill="#FBBC05"
              />
              <path
                d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                fill="#EA4335"
              />
            </svg>
          )}
          {isGoogleLoading ? "Signing up..." : "Sign up with Google"}
        </button>

        <p className="mt-6 text-center text-[13px] text-[color:var(--muted)]">
          Already have an account?{" "}
          <Link
            href="/login"
            className="text-[var(--accent)] hover:underline font-medium"
          >
            Sign in
          </Link>
        </p>
      </motion.div>
    </div>
  );
}
