/**
 * @fileoverview Customer self-service portal page for managing cats,
 * creating grooming reservations, and tracking reservation progress.
 */

/* ==========================================================================
   IMPORTS & CONSTANTS
   ========================================================================== */
import React, { useCallback, useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Calendar, Cat, Home, LogOut, Plus } from "lucide-react";
import Badge from "@/components/Badge";
import Button from "@/components/Button";
import CatFormModal from "@/pages/dashboard/_components/CatFormModal";
import PortalBookingForm, {
    SERVICE_METHODS,
} from "@/pages/portal/_components/PortalBookingForm";
import {
    clearAuthSession,
    getStoredToken,
    getStoredUser,
    logoutSession,
} from "@/services/authApi";
import {
    createReservation,
    getCustomerCats,
    getCustomerReservations,
} from "@/services/reservationApi";
import { getPublicBranches, getPublicServices } from "@/services/serviceApi";
import type {
    BackendBranch,
    BackendCat,
    BackendReservation,
    BackendService,
} from "@/services/types";

const WORK_STATUS_BADGE: Record<
    string,
    "default" | "success" | "warning" | "error"
> = {
    Pending: "warning",
    "In Progress": "default",
    Completed: "success",
    Cancelled: "error",
};

const formatIdr = (amount: number): string =>
    new Intl.NumberFormat("id-ID", {
        style: "currency",
        currency: "IDR",
        maximumFractionDigits: 0,
    }).format(amount);

/* ==========================================================================
   MAIN COMPONENT
   ========================================================================== */
/**
 * CustomerPortalPage provides authenticated customers with cat management,
 * reservation booking, and live grooming progress tracking.
 */
export const CustomerPortalPage: React.FC = () => {
    const navigate = useNavigate();
    const token = getStoredToken();
    const user = getStoredUser();
    const customerId = user?.customer_id ?? "";

    const [branches, setBranches] = useState<BackendBranch[]>([]);
    const [services, setServices] = useState<BackendService[]>([]);
    const [cats, setCats] = useState<BackendCat[]>([]);
    const [reservations, setReservations] = useState<BackendReservation[]>([]);
    const [loading, setLoading] = useState<boolean>(true);
    const [error, setError] = useState<string>("");
    const [catModalOpen, setCatModalOpen] = useState<boolean>(false);

    const [branchId, setBranchId] = useState<string>("");
    const [catId, setCatId] = useState<string>("");
    const [serviceId, setServiceId] = useState<string>("");
    const [serviceMethod, setServiceMethod] = useState<string>(SERVICE_METHODS[0]);
    const [scheduledAt, setScheduledAt] = useState<string>("");
    const [submitting, setSubmitting] = useState<boolean>(false);
    const [submitFeedback, setSubmitFeedback] = useState<string>("");

    const loadPortalData = useCallback(async () => {
        if (!token || !customerId) return;
        setLoading(true);
        setError("");
        try {
            const [branchRes, serviceRes, catRes, resvRes] = await Promise.all([
                getPublicBranches(),
                getPublicServices(),
                getCustomerCats(customerId, token),
                getCustomerReservations(customerId, token),
            ]);
            const nextBranches = branchRes.data ?? [];
            const nextServices = serviceRes.data ?? [];
            const nextCats = catRes.data ?? [];
            setBranches(nextBranches);
            setServices(nextServices);
            setCats(nextCats);
            setReservations(resvRes.data ?? []);
            setBranchId((prev) => prev || nextBranches[0]?.branch_id || "");
            setServiceId((prev) => prev || nextServices[0]?.id || "");
            setCatId((prev) => prev || nextCats[0]?.cat_id || "");
        } catch (err: unknown) {
            setError(
                err instanceof Error
                    ? err.message
                    : "Gagal memuat data portal pelanggan."
            );
        } finally {
            setLoading(false);
        }
    }, [customerId, token]);

    useEffect(() => {
        if (!token || !user) {
            navigate("/login", { replace: true });
            return;
        }
        if (user.role === "admin" || user.role === "owner") {
            navigate("/dashboard", { replace: true });
            return;
        }
        let mounted = true;
        if (mounted) {
            void loadPortalData();
        }
        return () => {
            mounted = false;
        };
    }, [loadPortalData, navigate, token, user?.role]);

    const handleLogout = async () => {
        try {
            if (token) await logoutSession(token);
        } catch {
            // Clear local session regardless of network outcome.
        } finally {
            clearAuthSession();
            navigate("/login", { replace: true });
        }
    };

    const handleCreateReservation = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!customerId || !branchId || !catId || !serviceId) {
            setSubmitFeedback("Lengkapi cabang, kucing, dan layanan terlebih dahulu.");
            return;
        }
        setSubmitting(true);
        setSubmitFeedback("");
        try {
            await createReservation(
                {
                    branch_id: branchId,
                    customer_id: customerId,
                    cat_id: catId,
                    service_id: serviceId,
                    service_method: serviceMethod,
                    scheduled_at: scheduledAt ? new Date(scheduledAt).toISOString() : null,
                },
                token
            );
            setSubmitFeedback("Reservasi berhasil dibuat.");
            setScheduledAt("");
            await loadPortalData();
        } catch (err: unknown) {
            setSubmitFeedback(
                err instanceof Error ? err.message : "Gagal membuat reservasi."
            );
        } finally {
            setSubmitting(false);
        }
    };

    if (!token || !user || user.role === "admin" || user.role === "owner") {
        return null;
    }

    const branchMap = new Map(branches.map((b) => [b.branch_id, b.name]));
    const serviceMap = new Map(services.map((s) => [s.id, s.name]));
    const catMap = new Map(cats.map((c) => [c.cat_id, c.name]));

    return (
        <div className="min-h-screen bg-[#fafafa] text-[#05032c]">
            <header className="border-b border-[#e5e7eb] bg-white">
                <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4 sm:px-6">
                    <div>
                        <span className="text-lg font-extrabold tracking-tight text-[#08245c]">
                            DR. MEOWW
                        </span>
                        <p className="text-xs text-[#64748b]">
                            Portal Pelanggan &bull; {user.name}
                        </p>
                    </div>
                    <div className="flex items-center gap-2">
                        <Link
                            to="/"
                            className="inline-flex items-center gap-1.5 rounded-xl border border-[#e5e7eb] px-3 py-2 text-xs font-semibold text-[#08245c] hover:bg-[#f8fafc]"
                        >
                            <Home className="h-3.5 w-3.5" />
                            Beranda
                        </Link>
                        <Button
                            size="small"
                            variantStyle="outline"
                            onClick={handleLogout}
                            leftIcon={<LogOut className="h-3.5 w-3.5" />}
                        >
                            Keluar
                        </Button>
                    </div>
                </div>
            </header>

            <main className="mx-auto grid max-w-6xl gap-6 px-4 py-6 sm:px-6 lg:grid-cols-12">
                {error && (
                    <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 lg:col-span-12">
                        {error}
                    </div>
                )}

                <section className="space-y-6 lg:col-span-5">
                    <div className="rounded-2xl border border-[#e5e7eb] bg-white p-5 shadow-sm">
                        <div className="mb-4 flex items-center justify-between">
                            <h2 className="flex items-center gap-2 text-base font-bold text-[#08245c]">
                                <Cat className="h-4 w-4 text-[#f2b300]" />
                                Kucing Saya ({cats.length})
                            </h2>
                            <Button
                                size="small"
                                variantStyle="filled"
                                onClick={() => setCatModalOpen(true)}
                                leftIcon={<Plus className="h-3.5 w-3.5" />}
                            >
                                Tambah Kucing
                            </Button>
                        </div>
                        {loading ? (
                            <p className="text-sm text-[#64748b]">Memuat data kucing...</p>
                        ) : cats.length === 0 ? (
                            <p className="text-sm text-[#64748b]">
                                Belum ada kucing terdaftar. Tambahkan profil anabul Anda.
                            </p>
                        ) : (
                            <ul className="space-y-2.5">
                                {cats.map((cat) => (
                                    <li
                                        key={cat.cat_id}
                                        className="flex items-center justify-between rounded-xl border border-[#f1f5f9] bg-[#f8fafc] px-3.5 py-2.5"
                                    >
                                        <div>
                                            <p className="text-sm font-semibold text-[#08245c]">{cat.name}</p>
                                            <p className="text-xs text-[#64748b]">
                                                {cat.breeds || "Domestik"} &bull; {cat.weight} kg
                                            </p>
                                        </div>
                                        <Badge size="small" badgeState="default" variantStyle="outline" label={cat.tempramen || "Jinak"} />
                                    </li>
                                ))}
                            </ul>
                        )}
                    </div>

                    <PortalBookingForm
                        branches={branches}
                        cats={cats}
                        services={services}
                        branchId={branchId}
                        catId={catId}
                        serviceId={serviceId}
                        serviceMethod={serviceMethod}
                        scheduledAt={scheduledAt}
                        submitting={submitting}
                        submitFeedback={submitFeedback}
                        onBranchChange={setBranchId}
                        onCatChange={setCatId}
                        onServiceChange={setServiceId}
                        onServiceMethodChange={setServiceMethod}
                        onScheduledAtChange={setScheduledAt}
                        onSubmit={handleCreateReservation}
                        formatIdr={formatIdr}
                    />
                </section>

                <section className="rounded-2xl border border-[#e5e7eb] bg-white p-5 shadow-sm lg:col-span-7">
                    <h2 className="mb-4 flex items-center gap-2 text-base font-bold text-[#08245c]">
                        <Calendar className="h-4 w-4 text-[#f2b300]" />
                        Progres & Riwayat Reservasi Saya
                    </h2>
                    {loading ? (
                        <p className="text-sm text-[#64748b]">Memuat riwayat reservasi...</p>
                    ) : reservations.length === 0 ? (
                        <p className="text-sm text-[#64748b]">
                            Belum ada reservasi. Gunakan formulir di samping untuk booking grooming.
                        </p>
                    ) : (
                        <div className="space-y-3">
                            {reservations.map((resv) => (
                                <article
                                    key={resv.reservation_id}
                                    className="rounded-xl border border-[#f1f5f9] bg-[#f8fafc] p-4"
                                >
                                    <div className="flex flex-wrap items-start justify-between gap-2">
                                        <div>
                                            <p className="text-sm font-bold text-[#08245c]">
                                                {serviceMap.get(resv.service_id) ?? resv.service_id}
                                            </p>
                                            <p className="text-xs text-[#475569]">
                                                Anabul: {catMap.get(resv.cat_id) ?? resv.cat_id} &bull; Cabang:{" "}
                                                {resv.branch_id ? (branchMap.get(resv.branch_id) ?? resv.branch_id) : "-"}
                                            </p>
                                            <p className="mt-1 text-xs text-[#64748b]">
                                                Metode: {resv.service_method} &bull;{" "}
                                                {resv.scheduled_at
                                                    ? new Date(resv.scheduled_at).toLocaleString("id-ID")
                                                    : "Jadwal fleksibel"}
                                            </p>
                                        </div>
                                        <div className="flex flex-col items-end gap-1.5">
                                            <Badge
                                                size="small"
                                                badgeState={WORK_STATUS_BADGE[resv.work_status] ?? "default"}
                                                variantStyle="outline"
                                                label={resv.work_status}
                                            />
                                            <Badge
                                                size="small"
                                                badgeState={resv.paymen_status === "Paid" ? "success" : "warning"}
                                                variantStyle="outline"
                                                label={resv.paymen_status}
                                            />
                                            <span className="text-xs font-bold text-[#08245c]">
                                                {formatIdr(resv.total_bill)}
                                            </span>
                                        </div>
                                    </div>
                                </article>
                            ))}
                        </div>
                    )}
                </section>
            </main>

            <CatFormModal
                isOpen={catModalOpen}
                token={token}
                customerId={customerId}
                editingCat={null}
                onClose={() => setCatModalOpen(false)}
                onSuccess={() => void loadPortalData()}
            />
        </div>
    );
};

export default CustomerPortalPage;
