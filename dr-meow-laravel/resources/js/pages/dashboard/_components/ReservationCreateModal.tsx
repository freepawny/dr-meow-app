/* ==========================================================================
   IMPORTS & UTILITIES
   ========================================================================== */
import React, { useEffect, useState } from "react";
import { AlertCircle } from "lucide-react";
import Button from "@/components/Button";
import Modal from "@/components/Modal";
import { ApiError } from "@/services/api";
import {
    createReservation,
    getCustomerCats,
    getCustomers,
} from "@/services/reservationApi";
import { getPublicBranches, getServices } from "@/services/serviceApi";
import type {
    BackendBranch,
    BackendCat,
    BackendCustomer,
    BackendService,
} from "@/services/types";

/* ==========================================================================
   TYPES & INTERFACES
   ========================================================================== */
export interface ReservationCreateModalProps {
    /** Whether the modal is open. */
    isOpen: boolean;
    /** Active JWT bearer token. */
    token: string;
    /** Callback invoked when closing the modal. */
    onClose: () => void;
    /** Callback invoked after a reservation is created. */
    onSuccess: () => void;
}

const SERVICE_METHODS = [
    "Drop-off (Antar Mandiri)",
    "On-site Waiting",
    "Pick-up & Delivery",
    "House Call (Home Service)",
];

/* ==========================================================================
   MAIN COMPONENT
   ========================================================================== */
/**
 * Modal form for creating a new reservation linked to branch, customer, cat, and service.
 */
export const ReservationCreateModal: React.FC<ReservationCreateModalProps> = ({
    isOpen,
    token,
    onClose,
    onSuccess,
}) => {
    const [branches, setBranches] = useState<BackendBranch[]>([]);
    const [customers, setCustomers] = useState<BackendCustomer[]>([]);
    const [cats, setCats] = useState<BackendCat[]>([]);
    const [services, setServices] = useState<BackendService[]>([]);

    const [branchId, setBranchId] = useState("sukun");
    const [customerId, setCustomerId] = useState("");
    const [catId, setCatId] = useState("");
    const [serviceId, setServiceId] = useState("");
    const [serviceMethod, setServiceMethod] = useState(SERVICE_METHODS[0]);
    const [scheduledAt, setScheduledAt] = useState("2026-12-24T10:00");
    const [totalBill, setTotalBill] = useState("55000");

    const [submitting, setSubmitting] = useState(false);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        if (!isOpen || !token) {
            return;
        }
        let mounted = true;
        const loadLookups = async (): Promise<void> => {
            try {
                const [branchRes, custRes, svcRes] = await Promise.all([
                    getPublicBranches(),
                    getCustomers(token),
                    getServices(true, token),
                ]);
                if (!mounted) {
                    return;
                }
                const branchList = Array.isArray(branchRes.data)
                    ? branchRes.data
                    : [];
                const custList = Array.isArray(custRes.data) ? custRes.data : [];
                const svcList = Array.isArray(svcRes.data) ? svcRes.data : [];

                setBranches(branchList);
                setCustomers(custList);
                setServices(svcList);

                if (branchList.length > 0) {
                    setBranchId(branchList[0].branch_id);
                }
                if (custList.length > 0) {
                    setCustomerId(custList[0].customer_id);
                }
                if (svcList.length > 0) {
                    setServiceId(svcList[0].id);
                    setTotalBill(String(svcList[0].base_price));
                }
            } catch (err: unknown) {
                if (mounted) {
                    setError(
                        err instanceof Error
                            ? err.message
                            : "Gagal memuat data referensi reservasi.",
                    );
                }
            }
        };
        void loadLookups();
        return () => {
            mounted = false;
        };
    }, [isOpen, token]);

    useEffect(() => {
        if (!isOpen || !customerId || !token) {
            setCats([]);
            setCatId("");
            return;
        }
        let mounted = true;
        const loadCats = async (): Promise<void> => {
            try {
                const res = await getCustomerCats(customerId, token);
                if (!mounted) {
                    return;
                }
                const catList = Array.isArray(res.data) ? res.data : [];
                setCats(catList);
                setCatId(catList[0]?.cat_id ?? "");
            } catch {
                if (mounted) {
                    setCats([]);
                    setCatId("");
                }
            }
        };
        void loadCats();
        return () => {
            mounted = false;
        };
    }, [isOpen, customerId, token]);

    const handleServiceChange = (nextId: string): void => {
        setServiceId(nextId);
        const found = services.find((s) => s.id === nextId);
        if (found) {
            setTotalBill(String(found.base_price));
        }
    };

    const handleSubmit = async (
        e: React.FormEvent<HTMLFormElement>,
    ): Promise<void> => {
        e.preventDefault();
        setSubmitting(true);
        setError(null);
        try {
            await createReservation(
                {
                    branch_id: branchId || null,
                    customer_id: customerId,
                    cat_id: catId,
                    service_id: serviceId,
                    service_method: serviceMethod,
                    scheduled_at: scheduledAt.replace("T", " ") + ":00",
                    total_bill: Number(totalBill) || 0,
                    work_status: "Pending",
                    paymen_status: "Unpaid",
                    notification_h1: true,
                },
                token,
            );
            onSuccess();
            onClose();
        } catch (err: unknown) {
            if (err instanceof ApiError) {
                setError(err.message);
            } else {
                setError(
                    err instanceof Error
                        ? err.message
                        : "Gagal membuat reservasi.",
                );
            }
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <Modal
            isOpen={isOpen}
            onClose={onClose}
            title="Buat Reservasi Baru"
            className="max-w-[540px]"
        >
            <form
                onSubmit={(e) => void handleSubmit(e)}
                className="flex flex-col gap-4"
            >
                {error && (
                    <div
                        role="alert"
                        className="flex items-start gap-2 rounded-xl border border-red-300 bg-red-50 p-3 text-sm text-red-700"
                    >
                        <AlertCircle className="mt-0.5 size-4 shrink-0" />
                        <span>{error}</span>
                    </div>
                )}

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <div className="flex flex-col gap-1">
                        <label
                            htmlFor="res-branch"
                            className="text-sm font-bold text-primary-900"
                        >
                            Cabang
                        </label>
                        <select
                            id="res-branch"
                            value={branchId}
                            onChange={(e) => setBranchId(e.target.value)}
                            className="rounded-xl border border-grey-300 bg-surface-white px-3 py-2 text-sm"
                        >
                            {branches.map((b) => (
                                <option key={b.branch_id} value={b.branch_id}>
                                    {b.name}
                                </option>
                            ))}
                        </select>
                    </div>

                    <div className="flex flex-col gap-1">
                        <label
                            htmlFor="res-schedule"
                            className="text-sm font-bold text-primary-900"
                        >
                            Jadwal
                        </label>
                        <input
                            id="res-schedule"
                            type="datetime-local"
                            required
                            value={scheduledAt}
                            onChange={(e) => setScheduledAt(e.target.value)}
                            className="rounded-xl border border-grey-300 px-3 py-2 text-sm"
                        />
                    </div>
                </div>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <div className="flex flex-col gap-1">
                        <label
                            htmlFor="res-customer"
                            className="text-sm font-bold text-primary-900"
                        >
                            Pelanggan
                        </label>
                        <select
                            id="res-customer"
                            required
                            value={customerId}
                            onChange={(e) => setCustomerId(e.target.value)}
                            className="rounded-xl border border-grey-300 bg-surface-white px-3 py-2 text-sm"
                        >
                            {customers.map((c) => (
                                <option key={c.customer_id} value={c.customer_id}>
                                    {c.name} ({c.phone_number})
                                </option>
                            ))}
                        </select>
                    </div>

                    <div className="flex flex-col gap-1">
                        <label
                            htmlFor="res-cat"
                            className="text-sm font-bold text-primary-900"
                        >
                            Kucing
                        </label>
                        <select
                            id="res-cat"
                            required
                            value={catId}
                            onChange={(e) => setCatId(e.target.value)}
                            className="rounded-xl border border-grey-300 bg-surface-white px-3 py-2 text-sm"
                        >
                            {cats.length === 0 ? (
                                <option value="">
                                    Pelanggan belum punya kucing
                                </option>
                            ) : (
                                cats.map((cat) => (
                                    <option key={cat.cat_id} value={cat.cat_id}>
                                        {cat.name} ({cat.weight} kg)
                                    </option>
                                ))
                            )}
                        </select>
                    </div>
                </div>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <div className="flex flex-col gap-1">
                        <label
                            htmlFor="res-service"
                            className="text-sm font-bold text-primary-900"
                        >
                            Paket Layanan
                        </label>
                        <select
                            id="res-service"
                            required
                            value={serviceId}
                            onChange={(e) => handleServiceChange(e.target.value)}
                            className="rounded-xl border border-grey-300 bg-surface-white px-3 py-2 text-sm"
                        >
                            {services.map((s) => (
                                <option key={s.id} value={s.id}>
                                    {s.name} (Rp{" "}
                                    {s.base_price.toLocaleString("id-ID")})
                                </option>
                            ))}
                        </select>
                    </div>

                    <div className="flex flex-col gap-1">
                        <label
                            htmlFor="res-method"
                            className="text-sm font-bold text-primary-900"
                        >
                            Metode Layanan
                        </label>
                        <select
                            id="res-method"
                            value={serviceMethod}
                            onChange={(e) => setServiceMethod(e.target.value)}
                            className="rounded-xl border border-grey-300 bg-surface-white px-3 py-2 text-sm"
                        >
                            {SERVICE_METHODS.map((m) => (
                                <option key={m} value={m}>
                                    {m}
                                </option>
                            ))}
                        </select>
                    </div>
                </div>

                <div className="flex flex-col gap-1">
                    <label
                        htmlFor="res-bill"
                        className="text-sm font-bold text-primary-900"
                    >
                        Total Tagihan (IDR)
                    </label>
                    <input
                        id="res-bill"
                        type="number"
                        min={0}
                        required
                        value={totalBill}
                        onChange={(e) => setTotalBill(e.target.value)}
                        className="tabular-nums rounded-xl border border-grey-300 px-3 py-2 text-sm"
                    />
                </div>

                <div className="flex justify-end gap-2 pt-2">
                    <Button
                        type="button"
                        size="small"
                        variantStyle="outline"
                        onClick={onClose}
                        disabled={submitting}
                    >
                        Batal
                    </Button>
                    <Button
                        type="submit"
                        size="small"
                        variantStyle="filled"
                        disabled={submitting || !catId || !serviceId}
                        aria-disabled={submitting || !catId || !serviceId}
                    >
                        {submitting ? "Menyimpan…" : "Simpan Reservasi"}
                    </Button>
                </div>
            </form>
        </Modal>
    );
};

export default ReservationCreateModal;
