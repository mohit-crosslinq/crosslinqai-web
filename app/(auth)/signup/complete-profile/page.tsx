"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { motion } from "framer-motion";
import { ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";

const ORG_SIZES = [
  { value: "1-10", label: "1–10" },
  { value: "11-50", label: "11–50" },
  { value: "51-200", label: "51–200" },
  { value: "201-1000", label: "201–1,000" },
  { value: "1000+", label: "1,000+" },
];

const USE_CASES = [
  { value: "", label: "Select a use case..." },
  { value: "software_development", label: "Software Development" },
  { value: "marketing", label: "Marketing" },
  { value: "customer_support", label: "Customer Support" },
  { value: "research", label: "Research" },
  { value: "other", label: "Other" },
];

export default function CompleteProfilePage() {
  const router = useRouter();

  const [orgSize, setOrgSize] = useState<string | null>(null);
  const [useCase, setUseCase] = useState("");
  const [budget, setBudget] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleContinue = async () => {
    setIsSubmitting(true);
    sessionStorage.removeItem("crosslinq_signup");
    router.push("/wallet");
  };

  const handleSkip = () => {
    sessionStorage.removeItem("crosslinq_signup");
    router.push("/wallet");
  };

  return (
    <div className="mx-auto mt-8 w-full max-w-[480px]">
      <motion.div
        initial={{ opacity: 0, scale: 0.97 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.35, ease: "easeOut" }}
        className="rounded-2xl border border-[var(--border)] bg-[var(--panel)] backdrop-blur-2xl p-8"
      >
        <div className="text-center mb-8">
          <h1 className="text-[22px] font-semibold tracking-tight text-[color:var(--foreground)] font-sans">
            Tell us about your organization
          </h1>
          <p className="mt-2 text-[13px] text-[color:var(--muted)]">
            Help us tailor your experience. You can change these later.
          </p>
        </div>

        <div className="space-y-6">
          <div>
            <label className="block text-[12px] font-medium text-[color:var(--muted)] mb-3">
              Organization size
            </label>
            <div className="flex flex-wrap gap-2">
              {ORG_SIZES.map((size) => (
                <button
                  key={size.value}
                  type="button"
                  onClick={() => setOrgSize(size.value)}
                  className={cn(
                    "rounded-lg border px-3.5 py-2 text-[13px] font-medium transition-all duration-200 font-sans",
                    orgSize === size.value
                      ? "border-[var(--accent)] bg-[var(--accent)]/10 text-[var(--accent)] shadow-sm"
                      : "border-[var(--border)] bg-[var(--panel)] text-[var(--muted)] hover:border-[var(--muted)]/40 hover:text-[var(--foreground)]"
                  )}
                >
                  {size.label}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label
              htmlFor="use_case"
              className="block text-[12px] font-medium text-[color:var(--muted)] mb-1.5"
            >
              Primary use case
            </label>
            <div className="relative">
              <select
                id="use_case"
                value={useCase}
                onChange={(e) => setUseCase(e.target.value)}
                className={cn(
                  "w-full rounded-xl border bg-[var(--panel)] text-[13px] text-[var(--foreground)] pl-4 pr-10 py-2.5 appearance-none outline-none transition-all duration-200 font-sans",
                  "border-[var(--border)] focus:border-[var(--accent)] focus:ring-1 focus:ring-[var(--accent)]/30",
                  !useCase && "text-[var(--muted)]"
                )}
              >
                {USE_CASES.map((uc) => (
                  <option key={uc.value} value={uc.value} disabled={uc.value === ""}>
                    {uc.label}
                  </option>
                ))}
              </select>
              <ChevronDown
                size={14}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-[var(--muted)] pointer-events-none"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="budget"
              className="block text-[12px] font-medium text-[color:var(--muted)] mb-1.5"
            >
              Monthly AI budget{" "}
              <span className="text-[color:var(--muted)]/60">(optional)</span>
            </label>
            <div className="relative">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-[13px] text-[var(--muted)]">
                $
              </span>
              <input
                id="budget"
                type="number"
                placeholder="500"
                value={budget}
                onChange={(e) => setBudget(e.target.value)}
                className={cn(
                  "w-full rounded-xl border bg-[var(--panel)] text-[13px] text-[var(--foreground)] placeholder:text-[var(--muted)] pl-7 pr-4 py-2.5",
                  "border-[var(--border)] focus:border-[var(--accent)] focus:ring-1 focus:ring-[var(--accent)]/30 outline-none transition-all duration-200 font-sans"
                )}
              />
              <span className="absolute right-3 top-1/2 -translate-y-1/2 text-[12px] text-[var(--muted)]">
                USD
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={handleContinue}
            disabled={isSubmitting}
            className="w-full rounded-xl bg-gradient-to-r from-[#3b82f6] to-[#6366f1] text-white text-[13px] font-medium py-2.5 shadow-md shadow-blue-500/20 hover:brightness-105 active:brightness-95 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center"
          >
            {isSubmitting ? "Continuing..." : "Continue"}
          </button>

          <button
            type="button"
            onClick={handleSkip}
            className="w-full text-center text-[13px] text-[var(--accent)] hover:underline font-medium"
          >
            Skip for now
          </button>
        </div>
      </motion.div>
    </div>
  );
}
