/* ==========================================================================
   IMPORTS & UTILITIES
   ========================================================================== */
import React, { useCallback, useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
    AlertCircle,
    CheckCircle2,
    Plus,
    RefreshCw,
    Trash2,
} from "lucide-react";
import Badge from "@/components/Badge";
import Button from "@/components/Button";
import { ApiError } from "@/services/api";
import {
    clearAuthSession,
    getStoredToken,
    logoutSession,
} from "@/services/authApi";
import {
    deleteReservation,
    getReservations,
    updateReservation,
} from "@/services/reservationApi";
import type { BackendReservation } from "@/services/types";
import BackofficeShell from "./_components/BackofficeShell";
import ReservationCreateModal from "./_components/ReservationCreateModal";

const WORK_STATUS_OPTIONS = [
    "Pending",
    "Waiting",
    "Bathing",
    "Drying",
    "Ready",
    "Completed",
    "RejectedClinical",
];

/* ==========================================================================
   MAIN COMPONENT
   ========================================================================== */
/**
 * Admin daily reservation queue & cashier page (ADM-01) mounted at `/dashboard`.
 */
export const AdminQueuePage: React.FC = () => {
    const navigate = useNavigate();
    const [token, setToken] = useState<string>(() => getStoredToken());
    const [reservations, setReservations] = useState<BackendReservation[]>([]);
    const [statusFilter, setStatusFilter] = useState<string>("ALL");
    const [loading, setLoading] = useState(false);
    const [busyId, setBusyId] = useState<string | null>(null);
    const [error, setError] = useState<string | null>(null);
    const [isCreateOpen, setIsCreateOpen] = useState(false);

    const clearSessionAndRedirect = useCallback(() => {
        clearAuthSession();
        setToken("");
        setReservations([]);
        navigate("/login", { replace: true });
    }, [navigate]);

    const loadQueue = useCallback(
        async (activeToken: string) => {
            setLoading(true);
            setError(null);
            try {
                const res = await getReservations(activeToken);
                setReservations(Array.isArray(res.data) ? res.data : []);
            } catch (err: unknown) {
                if (err instanceof ApiError && err.status === 401) {
                    clearSessionAndRedirect();
                    return;
                }
                setError(
                    err instanceof Error
                        ? err.message
                        : "Gagal memuat antrean reservasi.",
                );
            } finally {
                setLoading(false);
            }
        },
        [clearSessionAndRedirect],
    );

    useEffect(() => {
        if (!token) {
            navigate("/login", { replace: true });
            return;
        }
        void loadQueue(token);
    }, [token, loadQueue, navigate]);

    const handleLogout = async (): Promise<void> => {
        try {
            if (token) {
                await logoutSession(token);
            }
        } catch {
            // Token may already be expired; clear local session regardless.
        } finally {
            clearSessionAndRedirect();
        }
    };

    const handleUpdateField = async (
        id: string,
        patch: { work_status?: string; paymen_status?: string },
    ): Promise<void> => {
        setBusyId(id);
        setError(null);
        try {
            await updateReservation(id, patch, token);
            await loadQueue(token);
        } catch (err: unknown) {
            if (err instanceof ApiError && err.status === 401) {
                clearSessionAndRedirect();
                return;
            }
            setError(
                err instanceof Error
                    ? err.message
                    : "Gagal memperbarui reservasi.",
            );
        } finally {
            setBusyId(null);
        }
    };

    const handleDelete = async (id: string): Promise<void> => {
        setBusyId(id);
        setError(null);
        try {
            await deleteReservation(id, token);
            await loadQueue(token);
        } catch (err: unknown) {
            if (err instanceof ApiError && err.status === 401) {
                clearSessionAndRedirect();
                return;
            }
            setError(
                err instanceof Error
                    ? err.message
                    : "Gagal menghapus reservasi.",
            );
        } finally {
            setBusyId(null);
        }
    };

    const filteredReservations = useMemo(() => {
        if (statusFilter === "ALL") {
            return reservations;
        }
        return reservations.filter((r) => r.work_status === statusFilter);
    }, [reservations, statusFilter]);

    const stats = useMemo(() => {
        const total = reservations.length;
        const completed = reservations.filter(
            (r) => r.work_status === "Completed",
        ).length;
        const unpaid = reservations.filter(
            (r) => r.paymen_status !== "Paid",
        ).length;
        return { total, active: total - completed, completed, unpaid };
    }, [reservations]);

    if (!token) {
        return null;
    }

    return (
        <BackofficeShell
            title="Antrean Harian & Kasir"
            subtitle="Kelola progres pengerjaan, pelunasan transaksi, dan reservasi baru cabang."
            onLogout={handleLogout}
            actions={
                <>
                    <Button
                        type="button"
                        size="small"
                        variantStyle="outline"
                        onClick={() => void loadQueue(token)}
                        leftIcon={<RefreshCw className="size-4" />}
                    >
                        Muat Ulang
                    </Button>
                    <Button
                        type="button"
                        size="small"
                        variantStyle="filled"
                        onClick={() => setIsCreateOpen(true)}
                        leftIcon={<Plus className="size-4" />}
                    >
                        Buat Reservasi
                    </Button>
                </>
            }
        >
            <section
                aria-label="Ringkasan Antrean"
                className="grid grid-cols-2 gap-3 md:grid-cols-4"
            >
                <div className="rounded-2xl border border-grey-200 bg-surface-white p-4">
                    <span className="text-xs font-semibold text-grey-500">
                        Total Reservasi
                    </span>
                    <p className="tabular-nums mt-1 font-quicksand text-2xl font-bold text-primary-900">
                        {stats.total}
                    </p>
                </div>
                <div className="rounded-2xl border border-grey-200 bg-surface-white p-4">
                    <span className="text-xs font-semibold text-grey-500">
                        Sedang Berjalan
                    </span>
                    <p className="tabular-nums mt-1 font-quicksand text-2xl font-bold text-primary-700">
                        {stats.active}
                    </p>
                </div>
                <div className="rounded-2xl border border-grey-200 bg-surface-white p-4">
                    <span className="text-xs font-semibold text-grey-500">
                        Selesai
                    </span>
                    <p className="tabular-nums mt-1 font-quicksand text-2xl font-bold text-green-700">
                        {stats.completed}
                    </p>
                </div>
                <div className="rounded-2xl border border-grey-200 bg-surface-white p-4">
                    <span className="text-xs font-semibold text-grey-500">
                        Belum Lunas
                    </span>
                    <p className="tabular-nums mt-1 font-quicksand text-2xl font-bold text-yellow-700">
                        {stats.unpaid}
                    </p>
                </div>
            </section>

            <div className="flex flex-wrap items-center gap-2">
                {["ALL", ...WORK_STATUS_OPTIONS].map((status) => (
                    <button
                        key={status}
                        type="button"
                        onClick={() => setStatusFilter(status)}
                        className={`rounded-full border px-3.5 py-1.5 text-xs font-bold transition-colors ${
                            statusFilter === status
                                ? "border-primary-900 bg-primary-900 text-white"
                                : "border-grey-200 bg-surface-white text-grey-700 hover:bg-primary-50"
                        }`}
                    >
                        {status === "ALL" ? "Semua Status" : status}
                    </button>
                ))}
            </div>

            {error && (
                <div
                    role="alert"
                    className="flex items-start gap-2 rounded-xl border border-red-300 bg-red-50 p-3 text-sm text-red-700"
                >
                    <AlertCircle className="mt-0.5 size-4 shrink-0" />
                    <span>{error}</span>
                </div>
            )}

            {loading ? (
                <p className="font-nunito text-sm text-grey-600">
                    Memuat daftar reservasi…
                </p>
            ) : filteredReservations.length === 0 ? (
                <p className="rounded-2xl border border-grey-200 bg-surface-white p-6 font-nunito text-sm text-grey-600">
                    Belum ada reservasi untuk filter ini.
                </p>
            ) : (
                <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                    {filteredReservations.map((item) => {
                        const isPaid = item.paymen_status === "Paid";
                        const isBusy = busyId === item.reservation_id;
                        return (
                            <article
                                key={item.reservation_id}
                                className="flex flex-col justify-between gap-3 rounded-2xl border border-grey-200 bg-surface-white p-5"
                            >
                                <div className="flex flex-col gap-1.5">
                                    <div className="flex items-center justify-between gap-2">
                                        <span className="font-quicksand text-base font-bold text-primary-900">
                                            {item.reservation_id}
                                        </span>
                                        <Badge
                                            size="small"
                                            badgeState={
                                                isPaid ? "success" : "warning"
                                            }
                                            variantStyle="outline"
                                            label={item.paymen_status}
                                        />
                                    </div>
                                    <p className="font-nunito text-sm text-grey-700">
                                        Layanan:{" "}
                                        <strong>{item.service_id}</strong> •{" "}
                                        {item.service_method}
                                    </p>
                                    <p className="tabular-nums font-nunito text-xs text-grey-500">
                                        Cabang: {item.branch_id ?? "-"} •
                                        Jadwal:{" "}
                                        {item.scheduled_at
                                            ? new Date(
                                                  item.scheduled_at,
                                              ).toLocaleString("id-ID")
                                            : "-"}
                                    </p>
                                    <p className="tabular-nums font-quicksand text-lg font-bold text-primary-900">
                                        Rp{" "}
                                        {item.total_bill.toLocaleString(
                                            "id-ID",
                                        )}
                                    </p>
                                </div>

                                <div className="flex flex-wrap items-center justify-between gap-2 border-t border-grey-100 pt-3">
                                    <select
                                        aria-label={`Ubah status ${item.reservation_id}`}
                                        value={item.work_status}
                                        disabled={isBusy}
                                        onChange={(e) =>
                                            void handleUpdateField(
                                                item.reservation_id,
                                                { work_status: e.target.value },
                                            )
                                        }
                                        className="rounded-xl border border-grey-300 bg-surface-white px-2.5 py-1.5 text-xs font-bold text-primary-900"
                                    >
                                        {WORK_STATUS_OPTIONS.map((st) => (
                                            <option key={st} value={st}>
                                                {st}
                                            </option>
                                        ))}
                                    </select>

                                    <div className="flex items-center gap-2">
                                        <Button
                                            type="button"
                                            size="small"
                                            variantStyle="outline"
                                            disabled={isBusy}
                                            onClick={() =>
                                                void handleUpdateField(
                                                    item.reservation_id,
                                                    {
                                                        paymen_status: isPaid
                                                            ? "Unpaid"
                                                            : "Paid",
                                                    },
                                                )
                                            }
                                            leftIcon={
                                                <CheckCircle2 className="size-4" />
                                            }
                                        >
                                            {isPaid
                                                ? "Set Unpaid"
                                                : "Tandai Lunas"}
                                        </Button>
                                        <Button
                                            type="button"
                                            size="small"
                                            variantStyle="outline"
                                            disabled={isBusy}
                                            onClick={() =>
                                                void handleDelete(
                                                    item.reservation_id,
                                                )
                                            }
                                            leftIcon={
                                                <Trash2 className="size-4" />
                                            }
                                        >
                                            Hapus
                                        </Button>
                                    </div>
                                </div>
                            </article>
                        );
                    })}
                </div>
            )}

            <ReservationCreateModal
                isOpen={isCreateOpen}
                token={token}
                onClose={() => setIsCreateOpen(false)}
                onSuccess={() => void loadQueue(token)}
            />
        </BackofficeShell>
    );
};

export default AdminQueuePage;
