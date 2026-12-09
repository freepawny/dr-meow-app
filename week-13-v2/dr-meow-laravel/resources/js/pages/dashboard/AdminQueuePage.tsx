/* ==========================================================================
   IMPORTS & UTILITIES
   ========================================================================== */
import React, { useCallback, useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { AlertCircle, Layers, LogOut, RefreshCw } from "lucide-react";
import Badge from "@/components/Badge";
import Button from "@/components/Button";
import { ApiError } from "@/services/api";
import {
    AUTH_TOKEN_STORAGE_KEY,
    AUTH_USER_STORAGE_KEY,
    logoutSession,
} from "@/services/authApi";
import { getReservations } from "@/services/reservationApi";
import type { BackendReservation } from "@/services/types";

/* ==========================================================================
   MAIN COMPONENT
   ========================================================================== */
/**
 * Admin daily reservation queue page (ADM-01) mounted at `/dashboard`.
 */
export const AdminQueuePage: React.FC = () => {
    const navigate = useNavigate();
    const [token, setToken] = useState<string>(() => {
        return sessionStorage.getItem(AUTH_TOKEN_STORAGE_KEY) ?? "";
    });
    const [reservations, setReservations] = useState<BackendReservation[]>([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const clearSessionAndRedirect = useCallback(() => {
        sessionStorage.removeItem(AUTH_TOKEN_STORAGE_KEY);
        sessionStorage.removeItem(AUTH_USER_STORAGE_KEY);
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
            // Token may already be expired; proceed with local session cleanup.
        } finally {
            clearSessionAndRedirect();
        }
    };

    if (!token) {
        return null;
    }

    return (
        <main className="min-h-screen overflow-x-clip bg-surface-grey px-4 py-8">
            <div className="mx-auto flex w-full max-w-[1140px] flex-col gap-6">
                <header className="flex flex-wrap items-center justify-between gap-4">
                    <div>
                        <h1 className="font-quicksand text-2xl font-bold text-primary-700">
                            Antrean Harian & Kasir — DR. MEOWW
                        </h1>
                        <p className="font-nunito text-sm text-grey-500">
                            Ringkasan reservasi aktif cabang Sukun & Pakis.
                        </p>
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                        <Link
                            to="/dashboard/services"
                            className="inline-flex items-center gap-2 rounded-lg border border-grey-300 bg-surface-white px-3 py-2 font-nunito text-sm font-bold text-primary-700 hover:bg-grey-50"
                        >
                            <Layers className="size-4" />
                            Kelola Layanan
                        </Link>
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
                            variantStyle="outline"
                            onClick={() => void handleLogout()}
                            leftIcon={<LogOut className="size-4" />}
                        >
                            Keluar
                        </Button>
                    </div>
                </header>

                {error && (
                    <div
                        role="alert"
                        className="flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700"
                    >
                        <AlertCircle className="mt-0.5 size-4 shrink-0" />
                        <span>{error}</span>
                    </div>
                )}

                {loading ? (
                    <p className="font-nunito text-sm text-grey-500">
                        Memuat daftar reservasi...
                    </p>
                ) : reservations.length === 0 ? (
                    <p className="rounded-xl border border-grey-200 bg-surface-white p-6 font-nunito text-sm text-grey-500">
                        Belum ada reservasi tercatat.
                    </p>
                ) : (
                    <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                        {reservations.map((item) => (
                            <article
                                key={item.reservation_id}
                                className="flex flex-col gap-2 rounded-xl border border-grey-200 bg-surface-white p-4 shadow-sm"
                            >
                                <div className="flex items-center justify-between gap-2">
                                    <span className="font-quicksand text-base font-bold text-primary-700">
                                        {item.reservation_id}
                                    </span>
                                    <Badge
                                        size="small"
                                        badgeState="default"
                                        variantStyle="outline"
                                        label={item.work_status}
                                    />
                                </div>
                                <p className="font-nunito text-sm text-grey-600">
                                    Layanan: <strong>{item.service_id}</strong>{" "}
                                    • Metode: {item.service_method}
                                </p>
                                <div className="flex items-center justify-between font-nunito text-sm">
                                    <span className="text-grey-500">
                                        Cabang: {item.branch_id ?? "-"}
                                    </span>
                                    <span className="font-bold text-text-accent">
                                        Rp{" "}
                                        {item.total_bill.toLocaleString("id-ID")}{" "}
                                        ({item.paymen_status})
                                    </span>
                                </div>
                            </article>
                        ))}
                    </div>
                )}
            </div>
        </main>
    );
};

export default AdminQueuePage;
