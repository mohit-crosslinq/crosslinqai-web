"use client";

import { useRouter } from "next/navigation";
import Link from "next/link";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { z } from "zod";
import { apiCreateTeam, apiGetOrgUnits, apiGetUsers } from "@/lib/api-client";
import { useScopeStore } from "@/stores/scope-store";
import { useUIStore } from "@/stores/ui-store";
import { cn } from "@/lib/utils";
import { Users, ChevronRight } from "lucide-react";

const formSchema = z.object({
  org_unit_id: z.string().min(1, "Org unit is required"),
  name: z.string().min(1, "Name is required").max(100),
  owner_user_id: z.string().min(1, "Owner is required"),
  budget_allocated_cents: z.number().min(0).optional(),
  alert_threshold_pct: z.number().min(0).max(100).optional(),
});

type FormValues = z.infer<typeof formSchema>;

export default function NewTeamPage() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const addToast = useUIStore((s) => s.addToast);
  const activeScope = useScopeStore((s) => s.activeScope);

  const defaultOuId =
    activeScope?.type === "org_unit" ? activeScope.id : "";

  const { data: ouData } = useQuery({
    queryKey: ["org-units"],
    queryFn: () => apiGetOrgUnits(),
  });

  const { data: usersData } = useQuery({
    queryKey: ["users"],
    queryFn: () => apiGetUsers(),
  });

  const orgUnits = ouData?.data ?? [];
  const users = usersData?.data ?? [];

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors, isSubmitting },
    setValue,
  } = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      org_unit_id: defaultOuId,
      name: "",
      owner_user_id: "",
      alert_threshold_pct: 80,
    },
  });

  const budgetAmount = watch("budget_allocated_cents");

  const createMutation = useMutation({
    mutationFn: (data: FormValues) =>
      apiCreateTeam({
        org_unit_id: data.org_unit_id,
        name: data.name,
        owner_user_id: data.owner_user_id,
        budget_allocated_cents: data.budget_allocated_cents,
      }),
    onSuccess: (team) => {
      queryClient.invalidateQueries({ queryKey: ["teams"] });
      addToast("success", "Team created successfully");
      router.push(`/teams/${team.id}`);
    },
    onError: () => {
      addToast("error", "Failed to create team");
    },
  });

  const onSubmit = (data: FormValues) => {
    createMutation.mutate(data);
  };

  const inputClass =
    "w-full rounded-xl border border-[var(--border)] bg-[var(--panel)] px-4 py-2.5 text-[13px] text-[var(--foreground)] placeholder:text-[var(--muted)] focus:border-[var(--accent)] focus:ring-1 focus:ring-[var(--accent)]/30 outline-none";
  const labelClass = "block text-[12px] font-medium text-[var(--muted)] mb-1.5";
  const errorClass = "text-[11px] text-red-400 mt-0.5";

  return (
    <div className="px-6 py-6 max-w-2xl">
      <div className="flex items-center gap-1.5 text-[12px] text-[var(--muted)] mb-6">
        <Link
          href="/teams"
          className="hover:text-[var(--foreground)] transition-colors"
        >
          Teams
        </Link>
        <ChevronRight size={12} />
        <span className="text-[var(--foreground)] font-medium">New</span>
      </div>

      <div className="flex items-center gap-3 mb-6">
        <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-[var(--border)] bg-[var(--panel)]">
          <Users size={18} className="text-[var(--muted)]" />
        </div>
        <h1 className="text-xl font-semibold text-[var(--foreground)]">
          Create Team
        </h1>
      </div>

      <form
        onSubmit={handleSubmit(onSubmit)}
        className="rounded-2xl border border-[var(--border)] bg-[var(--panel)] p-6 backdrop-blur-xl space-y-5"
      >
        <div>
          <label className={labelClass}>Org Unit *</label>
          <select
            {...register("org_unit_id")}
            className={inputClass}
            defaultValue={defaultOuId}
          >
            <option value="" className="bg-[var(--background)]">
              Select org unit...
            </option>
            {orgUnits.map((ou) => (
              <option
                key={ou.id}
                value={ou.id}
                className="bg-[var(--background)]"
              >
                {ou.name}
              </option>
            ))}
          </select>
          {errors.org_unit_id && (
            <p className={errorClass}>{errors.org_unit_id.message}</p>
          )}
        </div>

        <div>
          <label className={labelClass}>Team Name *</label>
          <input
            {...register("name")}
            type="text"
            placeholder="e.g. Platform, Backend, Design"
            className={inputClass}
          />
          {errors.name && (
            <p className={errorClass}>{errors.name.message}</p>
          )}
        </div>

        <div>
          <label className={labelClass}>Owner *</label>
          <select
            {...register("owner_user_id")}
            className={inputClass}
            defaultValue=""
          >
            <option value="" className="bg-[var(--background)]">
              Select team owner...
            </option>
            {users.map((user) => (
              <option
                key={user.id}
                value={user.id}
                className="bg-[var(--background)]"
              >
                {user.name} ({user.email})
              </option>
            ))}
          </select>
          {errors.owner_user_id && (
            <p className={errorClass}>{errors.owner_user_id.message}</p>
          )}
        </div>

        <div className="border-t border-[var(--border)] pt-5">
          <h3 className="text-[14px] font-medium text-[var(--foreground)] mb-4">
            Budget Allocation
          </h3>
          <p className="text-[12px] text-[var(--muted)] mb-4">
            Budget is inherited from the org unit. Set a budget to override.
          </p>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className={labelClass}>
                Monthly Budget Amount (USD)
              </label>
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
                      "budget_allocated_cents",
                      isNaN(dollars) ? undefined : Math.round(dollars * 100)
                    );
                  }}
                />
              </div>
            </div>

            <div>
              <label className={labelClass}>Alert Threshold (%)</label>
              <input
                type="number"
                {...register("alert_threshold_pct", { valueAsNumber: true })}
                placeholder="80"
                className={inputClass}
              />
            </div>
          </div>
        </div>

        <div className="flex items-center justify-end gap-3 pt-2">
          <Link
            href="/teams"
            className="rounded-xl border border-[var(--border)] px-4 py-2 text-[13px] text-[var(--muted)] hover:text-[var(--foreground)] hover:bg-white/5 transition"
          >
            Cancel
          </Link>
          <button
            type="submit"
            disabled={isSubmitting}
            className="rounded-xl bg-gradient-to-r from-[#3b82f6] to-[#6366f1] px-4 py-2 text-[13px] font-medium text-white shadow hover:brightness-105 transition disabled:opacity-50"
          >
            {isSubmitting ? "Creating..." : "Create Team"}
          </button>
        </div>
      </form>
    </div>
  );
}
