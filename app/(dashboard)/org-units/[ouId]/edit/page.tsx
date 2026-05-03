"use client";

import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { z } from "zod";
import { apiGetOrgUnit, apiUpdateOrgUnit } from "@/lib/api-client";
import { useUIStore } from "@/stores/ui-store";
import { Building2, ChevronRight } from "lucide-react";

const formSchema = z.object({
  name: z.string().min(1, "Name is required").max(100),
  description: z.string().max(500).optional(),
});

type FormValues = z.infer<typeof formSchema>;

export default function EditOrgUnitPage() {
  const params = useParams();
  const router = useRouter();
  const queryClient = useQueryClient();
  const addToast = useUIStore((s) => s.addToast);
  const ouId = params.ouId as string;

  const { data: ou, isLoading: ouLoading } = useQuery({
    queryKey: ["org-unit", ouId],
    queryFn: () => apiGetOrgUnit(ouId),
    enabled: !!ouId,
  });

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    values: {
      name: ou?.name ?? "",
      description: ou?.description ?? "",
    },
  });

  const updateMutation = useMutation({
    mutationFn: (data: FormValues) =>
      apiUpdateOrgUnit(ouId, {
        name: data.name,
        description: data.description || undefined,
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["org-unit", ouId] });
      queryClient.invalidateQueries({ queryKey: ["org-units"] });
      addToast("success", "Org unit updated");
      router.push(`/org-units/${ouId}`);
    },
    onError: () => {
      addToast("error", "Failed to update org unit");
    },
  });

  const onSubmit = (data: FormValues) => {
    updateMutation.mutate(data);
  };

  const inputClass =
    "w-full rounded-xl border border-[var(--border)] bg-[var(--panel)] px-4 py-2.5 text-[13px] text-[var(--foreground)] placeholder:text-[var(--muted)] focus:border-[var(--accent)] focus:ring-1 focus:ring-[var(--accent)]/30 outline-none";
  const labelClass = "block text-[12px] font-medium text-[var(--muted)] mb-1.5";
  const errorClass = "text-[11px] text-red-400 mt-0.5";

  if (ouLoading || !ou) {
    return (
      <div className="px-6 py-6 max-w-2xl">
        <div className="h-6 w-40 rounded-lg bg-white/[0.04] animate-pulse mb-6" />
        <div className="h-80 rounded-2xl bg-white/[0.04] animate-pulse" />
      </div>
    );
  }

  return (
    <div className="px-6 py-6 max-w-2xl">
      <div className="flex items-center gap-1.5 text-[12px] text-[var(--muted)] mb-6">
        <Link
          href="/org-units"
          className="hover:text-[var(--foreground)] transition-colors"
        >
          Org Units
        </Link>
        <ChevronRight size={12} />
        <Link
          href={`/org-units/${ouId}`}
          className="hover:text-[var(--foreground)] transition-colors"
        >
          {ou.name}
        </Link>
        <ChevronRight size={12} />
        <span className="text-[var(--foreground)] font-medium">Edit</span>
      </div>

      <div className="flex items-center gap-3 mb-6">
        <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-[var(--border)] bg-[var(--panel)]">
          <Building2 size={18} className="text-[var(--muted)]" />
        </div>
        <h1 className="text-xl font-semibold text-[var(--foreground)]">
          Edit Org Unit
        </h1>
      </div>

      <form
        onSubmit={handleSubmit(onSubmit)}
        className="rounded-2xl border border-[var(--border)] bg-[var(--panel)] p-6 backdrop-blur-xl space-y-5"
      >
        <div>
          <label className={labelClass}>Name *</label>
          <input
            {...register("name")}
            type="text"
            className={inputClass}
          />
          {errors.name && (
            <p className={errorClass}>{errors.name.message}</p>
          )}
        </div>

        <div>
          <label className={labelClass}>Description</label>
          <textarea
            {...register("description")}
            rows={3}
            className={inputClass}
          />
        </div>

        <div className="flex items-center justify-end gap-3 pt-2">
          <Link
            href={`/org-units/${ouId}`}
            className="rounded-xl border border-[var(--border)] px-4 py-2 text-[13px] text-[var(--muted)] hover:text-[var(--foreground)] hover:bg-white/5 transition"
          >
            Cancel
          </Link>
          <button
            type="submit"
            disabled={isSubmitting}
            className="rounded-xl bg-gradient-to-r from-[#3b82f6] to-[#6366f1] px-4 py-2 text-[13px] font-medium text-white shadow hover:brightness-105 transition disabled:opacity-50"
          >
            {isSubmitting ? "Saving..." : "Save Changes"}
          </button>
        </div>
      </form>
    </div>
  );
}
