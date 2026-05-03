"use client";

import {
  useState,
  useRef,
  useEffect,
  useCallback,
  Suspense,
} from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { motion } from "framer-motion";
import { Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { apiVerifyOTP, apiSignup, apiSendOTP } from "@/lib/api-client";
import { useAuthStore } from "@/stores/auth-store";

function VerifyForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const setAuth = useAuthStore((s) => s.setAuth);
  const email = searchParams.get("email") || "";

  const [otp, setOtp] = useState(Array(6).fill(""));
  const [isVerifying, setIsVerifying] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [countdown, setCountdown] = useState(45);
  const [isResending, setIsResending] = useState(false);
  const canResend = countdown <= 0;

  const inputRefs = useRef<(HTMLInputElement | null)[]>([]);

  useEffect(() => {
    inputRefs.current[0]?.focus();
  }, []);

  useEffect(() => {
    if (countdown <= 0) return;
    const timer = setInterval(() => {
      setCountdown((prev) => prev - 1);
    }, 1000);
    return () => clearInterval(timer);
  }, [countdown]);

  const handleChange = useCallback(
    (index: number, value: string) => {
      if (!/^\d*$/.test(value)) return;
      setError(null);

      const newOtp = [...otp];
      newOtp[index] = value.slice(-1);
      setOtp(newOtp);

      if (value && index < 5) {
        inputRefs.current[index + 1]?.focus();
      }
    },
    [otp]
  );

  const handleKeyDown = useCallback(
    (index: number, e: React.KeyboardEvent) => {
      if (e.key === "Backspace" && !otp[index] && index > 0) {
        inputRefs.current[index - 1]?.focus();
      }
      if (e.key === "ArrowLeft" && index > 0) {
        inputRefs.current[index - 1]?.focus();
      }
      if (e.key === "ArrowRight" && index < 5) {
        inputRefs.current[index + 1]?.focus();
      }
    },
    [otp]
  );

  const handlePaste = useCallback((e: React.ClipboardEvent) => {
    const pasted = e.clipboardData.getData("text").replace(/\D/g, "").slice(0, 6);
    if (pasted.length === 0) return;
    e.preventDefault();
    const newOtp = [...otp];
    for (let i = 0; i < pasted.length; i++) {
      if (i < 6) newOtp[i] = pasted[i];
    }
    setOtp(newOtp);
    inputRefs.current[Math.min(pasted.length, 5)]?.focus();
  }, [otp]);

  const handleVerify = async () => {
    const code = otp.join("");
    if (code.length !== 6) return;

    setIsVerifying(true);
    setError(null);

    try {
      await apiVerifyOTP(email, code);

      let signupData: { email: string; company_name: string; name: string } | null =
        null;
      try {
        const raw = sessionStorage.getItem("crosslinq_signup");
        if (raw) signupData = JSON.parse(raw);
      } catch {
        // ignore parse errors
      }

      const authRes = await apiSignup({
        email: email,
        company_name: signupData?.company_name || "",
        name: signupData?.name || "",
      });

      sessionStorage.removeItem("crosslinq_signup");
      setAuth(authRes.token, authRes.refresh_token, authRes.user, authRes.firm);
      router.push("/signup/complete-profile");
    } catch {
      setError("Invalid or expired code. Please try again.");
    } finally {
      setIsVerifying(false);
    }
  };

  const handleResend = async () => {
    setIsResending(true);
    setError(null);
    try {
      await apiSendOTP(email);
      setCountdown(45);
    } catch {
      setError("Failed to resend code. Please try again.");
    } finally {
      setIsResending(false);
    }
  };

  const isOtpComplete = otp.every((d) => d !== "");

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
            Verify your email
          </h1>
          <p className="mt-2 text-[13px] text-[color:var(--muted)]">
            We sent a 6-digit code to{" "}
            <span className="font-medium text-[color:var(--foreground)]">
              {email}
            </span>
          </p>
        </div>

        <div className="flex justify-center gap-2.5 mb-6" onPaste={handlePaste}>
          {otp.map((digit, i) => (
            <input
              key={i}
              ref={(el) => { inputRefs.current[i] = el; }}
              type="text"
              inputMode="numeric"
              maxLength={1}
              value={digit}
              onChange={(e) => handleChange(i, e.target.value)}
              onKeyDown={(e) => handleKeyDown(i, e)}
              className={cn(
                "w-12 h-14 rounded-xl border bg-[var(--panel)] text-center text-[18px] font-semibold text-[var(--foreground)] outline-none transition-all duration-200 font-sans",
                "border-[var(--border)] focus:border-[var(--accent)] focus:ring-1 focus:ring-[var(--accent)]/30",
                error && "border-red-500/60 focus:border-red-500",
                digit && "border-[var(--accent)]/50"
              )}
            />
          ))}
        </div>

        {error && (
          <motion.p
            initial={{ opacity: 0, y: -4 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-center text-[11px] text-red-500 mb-4"
          >
            {error}
          </motion.p>
        )}

        <button
          type="button"
          disabled={!isOtpComplete || isVerifying}
          onClick={handleVerify}
          className="w-full rounded-xl bg-gradient-to-r from-[#3b82f6] to-[#6366f1] text-white text-[13px] font-medium py-2.5 shadow-md shadow-blue-500/20 hover:brightness-105 active:brightness-95 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
        >
          {isVerifying ? (
            <>
              <Loader2 size={14} className="animate-spin" />
              Verifying...
            </>
          ) : (
            "Verify"
          )}
        </button>

        <div className="mt-5 text-center">
          {canResend ? (
            <button
              type="button"
              onClick={handleResend}
              disabled={isResending}
              className="text-[13px] text-[var(--accent)] hover:underline font-medium disabled:opacity-50"
            >
              {isResending ? "Sending..." : "Resend code"}
            </button>
          ) : (
            <span className="text-[13px] text-[color:var(--muted)]">
              Resend code in {Math.floor(countdown / 60)}:
              {(countdown % 60).toString().padStart(2, "0")}
            </span>
          )}
        </div>

        <p className="mt-4 text-center text-[12px] text-[color:var(--muted)]">
          <Link
            href="/signup"
            className="text-[var(--accent)] hover:underline"
          >
            Change email
          </Link>
        </p>
      </motion.div>
    </div>
  );
}

export default function SignupVerifyPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto mt-8 w-full max-w-[400px] flex items-center justify-center py-20">
          <Loader2 size={20} className="animate-spin text-[var(--muted)]" />
        </div>
      }
    >
      <VerifyForm />
    </Suspense>
  );
}
