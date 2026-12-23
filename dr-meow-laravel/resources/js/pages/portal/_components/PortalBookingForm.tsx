/**
 * @fileoverview Self-service reservation booking form component for the customer portal.
 */

/* ==========================================================================
   IMPORTS & CONSTANTS
   ========================================================================== */
import React from "react";
import { Sparkles } from "lucide-react";
import Button from "@/components/Button";
import type {
    BackendBranch,
    BackendCat,
    BackendService,
} from "@/services/types";

export const SERVICE_METHODS = [
    "Drop-off Clinic",
    "Antar-Jemput Kurir",
    "Home Service",
    "Grooming di Cabang",
] as const;

export interface PortalBookingFormProps {
    branches: BackendBranch[];
    cats: BackendCat[];
    services: BackendService[];
    branchId: string;
    catId: string;
    serviceId: string;
    serviceMethod: string;
    scheduledAt: string;
    submitting: boolean;
    submitFeedback: string;
    onBranchChange: (value: string) => void;
    onCatChange: (value: string) => void;
    onServiceChange: (value: string) => void;
    onServiceMethodChange: (value: string) => void;
    onScheduledAtChange: (value: string) => void;
    onSubmit: (e: React.FormEvent) => void;
    formatIdr: (amount: number) => string;
}

/* ==========================================================================
   MAIN COMPONENT
   ========================================================================== */
/**
 * Renders the customer reservation creation form inside `/portal`.
 */
export const PortalBookingForm: React.FC<PortalBookingFormProps> = ({
    branches,
    cats,
    services,
    branchId,
    catId,
    serviceId,
    serviceMethod,
    scheduledAt,
    submitting,
    submitFeedback,
    onBranchChange,
    onCatChange,
    onServiceChange,
    onServiceMethodChange,
    onScheduledAtChange,
    onSubmit,
    formatIdr,
}) => (
    <form
        onSubmit={onSubmit}
        className="rounded-2xl border border-[#e5e7eb] bg-white p-5 shadow-sm"
    >
        <h2 className="mb-4 flex items-center gap-2 text-base font-bold text-[#08245c]">
            <Sparkles className="h-4 w-4 text-[#f2b300]" />
            Buat Reservasi
        </h2>
        <div className="space-y-3">
            <div>
                <label
                    htmlFor="portal-branch"
                    className="mb-1 block text-xs font-semibold text-[#334155]"
                >
                    Cabang Klinik
                </label>
                <select
                    id="portal-branch"
                    value={branchId}
                    onChange={(e) => onBranchChange(e.target.value)}
                    className="w-full rounded-xl border border-[#cbd5e1] bg-white px-3 py-2 text-sm"
                >
                    {branches.map((b) => (
                        <option key={b.branch_id} value={b.branch_id}>
                            {b.name}
                        </option>
                    ))}
                </select>
            </div>
            <div>
                <label
                    htmlFor="portal-cat"
                    className="mb-1 block text-xs font-semibold text-[#334155]"
                >
                    Pilih Kucing
                </label>
                <select
                    id="portal-cat"
                    value={catId}
                    onChange={(e) => onCatChange(e.target.value)}
                    className="w-full rounded-xl border border-[#cbd5e1] bg-white px-3 py-2 text-sm"
                >
                    {cats.length === 0 && (
                        <option value="">Belum ada kucing</option>
                    )}
                    {cats.map((c) => (
                        <option key={c.cat_id} value={c.cat_id}>
                            {c.name} ({c.weight} kg)
                        </option>
                    ))}
                </select>
            </div>
            <div>
                <label
                    htmlFor="portal-service"
                    className="mb-1 block text-xs font-semibold text-[#334155]"
                >
                    Layanan Grooming
                </label>
                <select
                    id="portal-service"
                    value={serviceId}
                    onChange={(e) => onServiceChange(e.target.value)}
                    className="w-full rounded-xl border border-[#cbd5e1] bg-white px-3 py-2 text-sm"
                >
                    {services.map((s) => (
                        <option key={s.id} value={s.id}>
                            {s.name} ({formatIdr(s.base_price)})
                        </option>
                    ))}
                </select>
            </div>
            <div>
                <label
                    htmlFor="portal-method"
                    className="mb-1 block text-xs font-semibold text-[#334155]"
                >
                    Metode Layanan
                </label>
                <select
                    id="portal-method"
                    value={serviceMethod}
                    onChange={(e) => onServiceMethodChange(e.target.value)}
                    className="w-full rounded-xl border border-[#cbd5e1] bg-white px-3 py-2 text-sm"
                >
                    {SERVICE_METHODS.map((m) => (
                        <option key={m} value={m}>
                            {m}
                        </option>
                    ))}
                </select>
            </div>
            <div>
                <label
                    htmlFor="portal-schedule"
                    className="mb-1 block text-xs font-semibold text-[#334155]"
                >
                    Jadwal Kedatangan (Opsional)
                </label>
                <input
                    id="portal-schedule"
                    type="datetime-local"
                    value={scheduledAt}
                    onChange={(e) => onScheduledAtChange(e.target.value)}
                    className="w-full rounded-xl border border-[#cbd5e1] bg-white px-3 py-2 text-sm"
                />
            </div>
            {submitFeedback && (
                <p className="text-xs font-medium text-[#08245c]">
                    {submitFeedback}
                </p>
            )}
            <Button
                type="submit"
                size="medium"
                variantStyle="filled"
                disabled={submitting || cats.length === 0}
                className="w-full justify-center"
            >
                {submitting ? "Memproses..." : "Kirim Reservasi"}
            </Button>
        </div>
    </form>
);

export default PortalBookingForm;
