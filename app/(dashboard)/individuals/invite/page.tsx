"use client";

import { useRouter } from "next/navigation";
import Link from "next/link";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { z } from "zod";
import { apiInviteUsers, apiGetOrgUnits, apiGetTeams } from "@/lib/api-client";
import { useScopeStore } from "@/stores/scope-store";
import { useUIStore } from "@/stores/ui-store";
import { cn } from "@/lib/utils";
import { UserPlus, ChevronRight, Users, Layers } from "lucide-react";
import type { EntityType, MembershipRole } from "@/lib/types";

const roleOptions: { value: MembershipRole; label: string }[] = [
  { value: "VIEWER", label: "Viewer" },
  { value: "MANAGER", label: "Manager" },
  { value: "OWNER", label: "Owner" },
];

const formSchema = z.object({
  emails: z
    .string()
    .min(1, "At least one email is required")
    .refine(
      (val) => {
        const emails = val
          .split(/[\n,]+/)
          .map((e) => e.trim())
          .filter(Boolean);
        return emails.length > 0 && emails.length <= 10;
      },
      { message: "Enter 1-10 valid email addresses" }
    )
    .refine(
      (val) => {
        const emails = val
          .split(/[\n,]+/)
          .map((e) => e.trim())
          .filter(Boolean);
        return emails.every((e) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e));
      },
      { message: "One or more emails are invalid" }
    ),
  entity_type: z.enum(["org_unit", "team"]),
  entity_id: z.string().min(1, "Scope is required"),
  role: z.enum(["OWNER", "MANAGER", "VIEWER"]),
  budget_cents: z.number().min(0).optional(),
});

type FormValues = z.infer<typeof formSchema>;

export default function InvitePage() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const addToast = useUIStore((s) => s.addToast);
  const activeScope = useScopeStore((s) => s.activeScope);

  const defaultEntityType: EntityType =
    activeScope?.type === "team" ? "team" : "org_unit";
  const defaultEntityId =
    activeScope?.type === "org_unit" || activeScope?.type === "team"
      ? activeScope.id
      : "";

  const { data: ouData } = useQuery({
    queryKey: ["org-units"],
    queryFn: () => apiGetOrgUnits(),
  });

  const { data: teamsData } = useQuery({
    queryKey: ["teams", "all"],
    queryFn: () => apiGetTeams(),
  });

  const orgUnits = ouData?.data ?? [];
  const teams = teamsData?.data ?? [];

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      emails: "",
      entity_type: defaultEntityType,
      entity_id: defaultEntityId,
      role: "VIEWER",
    },
  });

  const entityType = watch("entity_type");
  const budgetAmount = watch("budget_cents");

  const scopeOptions =
    entityType === "org_unit"
      ? orgUnits.map((o) => ({ id: o.id, name: o.name }))
      : teams.map((t) => ({ id: t.id, name: t.name }));

  const inviteMutation = useMutation({
    mutationFn: (data: FormValues) => {
      const emails = data.emails
        .split(/[\n,]+/)
        .map((e) => e.trim())
        .filter(Boolean);
      return apiInviteUsers({
        emails,
        entity_type: data.entity_type,
        entity_id: data.entity_id,
        membership_role: data.role,
      });
    },
    onSuccess: (_, variables) => {
      const count = variables.emails
        .split(/[\n,]+/)
        .map((e) => e.trim())
        .filter(Boolean).length;
      queryClient.invalidateQueries({ queryKey: ["users"] });
      addToast("success", `${count} invitation${count > 1 ? "s" : ""} sent`);
      router.push("/individuals");
    },
    onError: () => {
      addToast("error", "Failed to send invitations");
    },
  });

  const onSubmit = (data: FormValues) => {
    inviteMutation.mutate(data);
  };

  const inputClass =
    "w-full rounded-xl border border-[var(--border)] bg-[var(--panel)] px-4 py-2.5 text-[13px] text-[var(--foreground)] placeholder:text-[var(--muted)] focus:border-[var(--accent)] focus:ring-1 focus:ring-[var(--accent)]/30 outline-none";
  const labelClass = "block text-[12px] font-medium text-[var(--muted)] mb-1.5";
  const errorClass = "text-[11px] text-red-400 mt-0.5";

  return (
    <div className="px-6 py-6 max-w-2xl">
      <div className="flex items-center gap-1.5 text-[12px] text-[var(--muted)] mb-6">
        <Link
          href="/individuals"
          className="hover:text-[var(--foreground)] transition-colors"
        >
          Individuals
        </Link>
        <ChevronRight size={12} />
        <span className="text-[var(--foreground)] font-medium">Invite</span>
      </div>

      <div className="flex items-center gap-3 mb-6">
        <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-[var(--border)] bg-[var(--panel)]">
          <UserPlus size={18} className="text-[var(--muted)]" />
        </div>
        <h1 className="text-xl font-semibold text-[var(--foreground)]">
          Invite Team Members
        </h1>
      </div>

      <form
        onSubmit={handleSubmit(onSubmit)}
        className="rounded-2xl border border-[var(--border)] bg-[var(--panel)] p-6 backdrop-blur-xl space-y-5"
      >
        <div>
          <label className={labelClass}>Email Addresses *</label>
          <textarea
            {...register("emails")}
            placeholder="Enter email addresses separated by commas or new lines (max 10)"
            rows={4}
            className={cn(inputClass, "resize-none")}
          />
          {errors.emails && (
            <p className={errorClass}>{errors.emails.message}</p>
          )}
          <p className="text-[11px] text-[var(--muted)] mt-1">
            Separate multiple emails with commas or new lines. Maximum 10 invitations at once.
          </p>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className={labelClass}>Scope Type</label>
            <select
              {...register("entity_type")}
              className={inputClass}
            >
              <option value="org_unit" className="bg-[var(--background)]">
                Org Unit
              </option>
              <option value="team" className="bg-[var(--background)]">
                Team
              </option>
            </select>
          </div>

          <div>
            <label className={labelClass}>
              {entityType === "org_unit" ? "Org Unit" : "Team"} *
            </label>
            <select
              {...register("entity_id")}
              className={inputClass}
            >
              <option value="" className="bg-[var(--background)]">
                {entityType === "org_unit"
                  ? "Select org unit..."
                  : "Select team..."}
              </option>
              {scopeOptions.map((s) => (
                <option
                  key={s.id}
                  value={s.id}
                  className="bg-[var(--background)]"
                >
                  {s.name}
                </option>
              ))}
            </select>
            {errors.entity_id && (
              <p className={errorClass}>{errors.entity_id.message}</p>
            )}
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className={labelClass}>Role *</label>
            <select {...register("role")} className={inputClass}>
              {roleOptions.map((r) => (
                <option
                  key={r.value}
                  value={r.value}
                  className="bg-[var(--background)]"
                >
                  {r.label}
                </option>
              ))}
            </select>
            {errors.role && (
              <p className={errorClass}>{errors.role.message}</p>
            )}
          </div>

          <div>
            <label className={labelClass}>Personal Budget (optional)</label>
            <div className="relative">
              <span className="absolute left-4 top-1/2 -translate-y-1/2 text-[13px] text-[var(--muted)]">
                $
              </span>
              <input
                type="number"
                placeholder="0.00"
                className={cn(inputClass, "pl-8")}
                value={budgetAmount ? budgetAmount / 100 : ""}
                onChange={(e) => {
                  const dollars = parseFloat(e.target.value);
                  setValue(
                    "budget_cents",
                    isNaN(dollars) ? undefined : Math.round(dollars * 100)
                  );
                }}
              />
            </div>
          </div>
        </div>

        <div className="flex items-center justify-end gap-3 pt-2">
          <Link
            href="/individuals"
            className="rounded-xl border border-[var(--border)] px-4 py-2 text-[13px] text-[var(--muted)] hover:text-[var(--foreground)] hover:bg-white/5 transition"
          >
            Cancel
          </Link>
          <button
            type="submit"
            disabled={isSubmitting}
            className="rounded-xl bg-gradient-to-r from-[#3b82f6] to-[#6366f1] px-4 py-2 text-[13px] font-medium text-white shadow hover:brightness-105 transition disabled:opacity-50"
          >
            {isSubmitting ? "Sending..." : "Send Invitations"}
          </button>
        </div>
      </form>
    </div>
  );
}
