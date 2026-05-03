"use client";

import { motion } from "framer-motion";
import Image from "next/image";

/* Inline LinkedIn icon */
function LinkedInIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
      <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 01-2.063-2.065 2.064 2.064 0 112.063 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z" />
    </svg>
  );
}

const founders = [
  {
    name: "Mohit Srivastava",
    role: "Co-Founder",
    image: "/founders/mohit.png",
    linkedin: "https://www.linkedin.com/in/mohitsrivastav/",
    credentials: [
      "IIIT Hyderabad - Computer Science",
      "IIM Bangalore - MBA",
      "Senior Director of Product, Zeta",
      "($2B SoftBank-backed fintech infrastructure)",
    ],
  },
  {
    name: "Manish Kumar Shukla",
    role: "Co-Founder",
    image: "/founders/manish.png",
    linkedin: "https://www.linkedin.com/in/mkshukla/",
    credentials: [
      "IIIT Hyderabad - BTech + MS, Computer Science",
      "Founder, Cheq (Y Combinator S23)",
      "Acquired by US fintech",
    ],
  },
];

export default function Slide13() {
  return (
    <div className="flex h-full flex-col">
      {/* Title */}
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="shrink-0 text-center"
      >
        <h1 className="text-2xl font-bold tracking-tight text-[color:var(--foreground)] sm:text-3xl lg:text-4xl">
          Category winners are defined by where they sit and what they understand
        </h1>
        <h2 className="mt-1 text-xl font-bold tracking-tight text-[color:var(--foreground)] sm:text-2xl lg:text-3xl">
          <span className="text-[color:var(--accent)]">Right to Play</span> → <span className="text-[color:var(--accent)]">Right to Win</span>.
        </h2>
      </motion.div>

      {/* Bridge label */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.5, delay: 0.1 }}
        className="shrink-0 mt-2 rounded-lg border border-[color:var(--border)] bg-[color:var(--panel)] px-3 py-1.5 text-center"
      >
        <p className="text-xs font-semibold text-[color:var(--muted)] sm:text-sm">
          Left-to-Right Capability Bridge:{" "}
          <span className="text-[color:var(--foreground)]">
            System understanding -&gt; Correct insertion point -&gt; Category ownership
          </span>
        </p>
      </motion.div>

      {/* Main two-column diagram */}
      <div className="mt-2 flex items-start gap-4 min-h-0">
        {/* LEFT */}
        <motion.div
          initial={{ opacity: 0, x: -30 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.5, delay: 0.2 }}
          className="flex flex-1 flex-col rounded-xl border-2 border-[color:var(--border)] bg-[color:var(--panel)] overflow-hidden"
        >
          <div className="shrink-0 border-b-2 border-[color:var(--border)] bg-[color:var(--background)] px-3 py-2">
            <p className="text-sm font-bold text-[color:var(--foreground)] sm:text-base">
              Understanding the System / Right to Play
            </p>
          </div>

          <div className="flex flex-col gap-2 px-3 py-2.5">
            <div className="rounded-md border border-[color:var(--border)] bg-[color:var(--background)] px-3 py-2">
              <p className="text-sm font-bold text-[color:var(--foreground)]">
                1. Enterprise Structure:
              </p>
              <p className="text-sm text-[color:var(--muted)]">
                Orgs, teams, projects, governance.
              </p>
              <div className="mt-1.5 space-y-0.5">
                <p className="text-[10px] leading-snug text-[color:var(--foreground)]/60 sm:text-xs">
                  We&apos;ve been doing Enterprise software for 17+ years seeing Zeta from $25m → $2B
                </p>
                <p className="text-[10px] leading-snug text-[color:var(--foreground)]/60 sm:text-xs">
                  We know how to sell and embed ourselves in Enterprises thanks to Directi
                </p>
              </div>
            </div>
            <div className="rounded-md border border-[color:var(--border)] bg-[color:var(--background)] px-3 py-2">
              <p className="text-sm font-bold text-[color:var(--foreground)]">
                2. Execution Infra:
              </p>
              <p className="text-sm text-[color:var(--muted)]">
                Identity, access, telemetry.
              </p>
              <div className="mt-1.5 space-y-0.5">
                <p className="text-[10px] leading-snug text-[color:var(--foreground)]/60 sm:text-xs">
                  Mohit leads the APM Observability, FinOps and AI Agentic SRE product for Zeta
                </p>
                <p className="text-[10px] leading-snug text-[color:var(--foreground)]/60 sm:text-xs">
                  Mohit also leads the IAM (Identity & Access Management) product for Zeta
                </p>
              </div>
            </div>
            <div className="rounded-md border border-[color:var(--border)] bg-[color:var(--background)] px-3 py-2">
              <p className="text-sm font-bold text-[color:var(--foreground)]">
                3. Agent Behavior:
              </p>
              <p className="text-sm text-[color:var(--muted)]">
                Multi-step workflows, retries, loops.
              </p>
              <div className="mt-1.5 space-y-0.5">
                <p className="text-[10px] leading-snug text-[color:var(--foreground)]/60 sm:text-xs">
                  Manish is a Principal Data Scientist at Zeta and leads all its ML & AI initiatives
                </p>
                <p className="text-[10px] leading-snug text-[color:var(--foreground)]/60 sm:text-xs">
                  Manish has deep expertise in modelling and in building agentic infra harness
                </p>
              </div>
            </div>
          </div>

          <div className="shrink-0 border-t-2 border-[color:var(--border)] bg-[color:var(--background)] px-3 py-1.5 text-center">
            <p className="text-xs font-semibold text-[color:var(--foreground)] sm:text-sm">
              We understand execution end-to-end.
            </p>
          </div>
        </motion.div>

        {/* Arrow */}
        <motion.div
          initial={{ opacity: 0, scaleX: 0 }}
          animate={{ opacity: 1, scaleX: 1 }}
          transition={{ duration: 0.5, delay: 0.45 }}
          className="flex shrink-0 items-center self-center"
        >
          <svg viewBox="0 0 120 40" className="w-16 h-8 sm:w-20 sm:h-10" fill="none">
            <path
              d="M0 20 h90 l-8 -10 M90 20 l-8 10"
              stroke="currentColor"
              className="text-[color:var(--accent)]"
              strokeWidth="3"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </motion.div>

        {/* RIGHT — nested boxes */}
        <motion.div
          initial={{ opacity: 0, x: 30 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.5, delay: 0.3 }}
          className="flex flex-1 flex-col rounded-xl border-2 border-[color:var(--accent)]/50 bg-[color:var(--accent)]/[0.04] overflow-hidden"
        >
          <div className="shrink-0 border-b-2 border-[color:var(--accent)]/30 bg-[color:var(--accent)]/[0.08] px-3 py-2">
            <p className="text-sm font-bold text-[color:var(--foreground)] sm:text-base">
              Owning the Right Layer / Right to Win
            </p>
          </div>

          <div className="flex flex-col px-2.5 py-2.5">
            <div className="rounded-md border-2 border-[color:var(--accent)]/50 bg-[color:var(--accent)]/[0.03] px-2.5 py-2">
              <p className="text-sm text-[color:var(--foreground)]">
                <span className="font-bold">Org-Aligned:</span>{" "}
                <span className="text-[color:var(--muted)]">Maps to enterprise structure</span>
              </p>
              <div className="mt-2 rounded-md border-2 border-[color:var(--accent)]/50 bg-[color:var(--accent)]/[0.04] px-2.5 py-2">
                <p className="text-sm text-[color:var(--foreground)]">
                  <span className="font-bold">Economic Control:</span>{" "}
                  <span className="text-[color:var(--muted)]">Becomes the financial system for AI</span>
                </p>
                <div className="mt-2 rounded-md border-2 border-[color:var(--accent)]/50 bg-[color:var(--accent)]/[0.05] px-2.5 py-2">
                  <p className="text-sm font-bold text-[color:var(--foreground)]">
                    System of Record:
                  </p>
                  <p className="text-sm text-[color:var(--muted)]">
                  Builds and captures context and decisions
                  </p>
                  <div className="mt-2 rounded-md border-2 border-[color:var(--accent)]/50 bg-[color:var(--accent)]/[0.06] px-2.5 py-2">
                    <p className="text-sm font-bold text-[color:var(--foreground)]">
                      Inside Execution:
                    </p>
                    <p className="text-sm text-[color:var(--muted)]">
                    Evaluates every step in real time
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="shrink-0 border-t-2 border-[color:var(--accent)]/30 bg-[color:var(--accent)]/[0.06] px-3 py-1.5 text-center">
            <p className="text-xs font-semibold text-[color:var(--foreground)] sm:text-sm">
              Cannot be added later — must be where execution flows.
            </p>
          </div>
        </motion.div>
      </div>

      {/* Bottom statement */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.6 }}
        className="shrink-0 mt-2 text-center"
      >
        <p className="text-sm font-bold text-[color:var(--foreground)] sm:text-base lg:text-lg">
          We understand AI execution within Enterprises end-to-end — so we know exactly where this layer must live.
        </p>
        <p className="mt-1 text-sm font-bold text-[color:var(--accent)] sm:text-base lg:text-lg">
          Most teams are building AI tools. We are building the gateway such AI systems run
        </p>
      </motion.div>

      {/* Founder cards */}
      <div className="mt-2 flex items-stretch gap-3 min-h-0">
        {founders.map((founder, i) => (
          <motion.div
            key={founder.name}
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.7 + i * 0.15 }}
            className="flex flex-1 flex-col rounded-xl border border-[color:var(--border)] bg-[color:var(--panel)] shadow-sm overflow-hidden"
          >
            <div className="flex items-center gap-3 px-4 py-3">
              <div className="relative h-14 w-14 shrink-0 overflow-hidden rounded-full border-2 border-[color:var(--accent)]/30 sm:h-16 sm:w-16">
                <Image
                  src={founder.image}
                  alt={founder.name}
                  fill
                  className="object-cover"
                  onError={(e) => {
                    (e.target as HTMLImageElement).style.display = "none";
                  }}
                />
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <span className="text-base font-bold text-[color:var(--accent)] sm:text-lg truncate">
                    {founder.name}
                  </span>
                  <a
                    href={founder.linkedin}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="shrink-0 text-[color:var(--accent)] hover:opacity-80 transition"
                    aria-label={`${founder.name} LinkedIn`}
                  >
                    <LinkedInIcon className="h-4 w-4 sm:h-5 sm:w-5" />
                  </a>
                </div>
                <p className="text-xs text-[color:var(--muted)] sm:text-sm">
                  {founder.role}
                </p>
              </div>
            </div>

            <div className="flex-1 border-t border-[color:var(--border)] px-4 py-2.5">
              <div className="border-l-2 border-[color:var(--accent)]/60 pl-3">
                {founder.credentials.map((line, j) => (
                  <p
                    key={j}
                    className={`text-xs leading-relaxed ${
                      j === founder.credentials.length - 1 && line.startsWith("(")
                        ? "text-[color:var(--muted)]"
                        : "text-[color:var(--foreground)]"
                    } sm:text-sm`}
                  >
                    {line}
                  </p>
                ))}
              </div>
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );
}
