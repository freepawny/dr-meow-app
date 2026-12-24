/* ==========================================================================
   IMPORTS & UTILITIES
   ========================================================================== */
import React, { useCallback, useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { AlertCircle, Cat, Pencil, Plus, Trash2 } from "lucide-react";
import Badge from "@/components/Badge";
import Button from "@/components/Button";
import Modal from "@/components/Modal";
import { ApiError } from "@/services/api";
import {
    clearAuthSession,
    getStoredToken,
    logoutSession,
} from "@/services/authApi";
import {
    createCustomer,
    deleteCat,
    deleteCustomer,
    getCustomerCats,
    getCustomerReservations,
    getCustomers,
    updateCustomer,
} from "@/services/reservationApi";
import type {
    BackendCat,
    BackendCustomer,
    BackendReservation,
} from "@/services/types";
import BackofficeShell from "./_components/BackofficeShell";
import CatFormModal from "./_components/CatFormModal";

/* ==========================================================================
   MAIN COMPONENT
   ========================================================================== */
/**
 * Master-Detail directory for managing customers, cats, vital temperatures,
 * and reservation history (ADM-03) mounted at `/dashboard/customers`.
 */
export const CustomersDirectoryPage: React.FC = () => {
    const navigate = useNavigate();
    const [token, setToken] = useState<string>(() => getStoredToken());
    const [customers, setCustomers] = useState<BackendCustomer[]>([]);
    const [selectedId, setSelectedId] = useState<string>("");
    const [search, setSearch] = useState("");
    const [cats, setCats] = useState<BackendCat[]>([]);
    const [reservations, setReservations] = useState<BackendReservation[]>([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const [isCustomerModalOpen, setIsCustomerModalOpen] = useState(false);
    const [editingCustomer, setEditingCustomer] =
        useState<BackendCustomer | null>(null);
    const [custName, setCustName] = useState("");
    const [custPhone, setCustPhone] = useState("");
    const [custEmail, setCustEmail] = useState("");
    const [custAddress, setCustAddress] = useState("");

    const [isCatModalOpen, setIsCatModalOpen] = useState(false);
    const [editingCat, setEditingCat] = useState<BackendCat | null>(null);

    const clearSessionAndRedirect = useCallback(() => {
        clearAuthSession();
        setToken("");
        navigate("/login", { replace: true });
    }, [navigate]);

    const loadCustomers = useCallback(
        async (activeToken: string) => {
            setLoading(true);
            setError(null);
            try {
                const res = await getCustomers(activeToken);
                const list = Array.isArray(res.data) ? res.data : [];
                setCustomers(list);
                setSelectedId((prev) =>
                    prev && list.some((c) => c.customer_id === prev)
                        ? prev
                        : (list[0]?.customer_id ?? ""),
                );
            } catch (err: unknown) {
                if (err instanceof ApiError && err.status === 401) {
                    clearSessionAndRedirect();
                    return;
                }
                setError(
                    err instanceof Error
                        ? err.message
                        : "Gagal memuat daftar pelanggan.",
                );
            } finally {
                setLoading(false);
            }
        },
        [clearSessionAndRedirect],
    );

    const loadCustomerDetails = useCallback(
        async (customerId: string, activeToken: string) => {
            if (!customerId) {
                setCats([]);
                setReservations([]);
                return;
            }
            try {
                const [catsRes, resvRes] = await Promise.all([
                    getCustomerCats(customerId, activeToken),
                    getCustomerReservations(customerId, activeToken),
                ]);
                setCats(Array.isArray(catsRes.data) ? catsRes.data : []);
                setReservations(
                    Array.isArray(resvRes.data) ? resvRes.data : [],
                );
            } catch {
                setCats([]);
                setReservations([]);
            }
        },
        [],
    );

    useEffect(() => {
        if (!token) {
            navigate("/login", { replace: true });
            return;
        }
        void loadCustomers(token);
    }, [token, loadCustomers, navigate]);

    useEffect(() => {
        if (token && selectedId) {
            void loadCustomerDetails(selectedId, token);
        }
    }, [token, selectedId, loadCustomerDetails]);

    const handleLogout = async (): Promise<void> => {
        try {
            if (token) {
                await logoutSession(token);
            }
        } catch {
            // Proceed with local cleanup.
        } finally {
            clearSessionAndRedirect();
        }
    };

    const openCustomerModal = (customer: BackendCustomer | null): void => {
        setEditingCustomer(customer);
        setCustName(customer?.name ?? "");
        setCustPhone(customer?.phone_number ?? "");
        setCustEmail("");
        setCustAddress(customer?.address ?? "");
        setIsCustomerModalOpen(true);
    };

    const handleSaveCustomer = async (
        e: React.FormEvent<HTMLFormElement>,
    ): Promise<void> => {
        e.preventDefault();
        try {
            const payload = {
                name: custName.trim(),
                phone: custPhone.trim(),
                email: custEmail.trim() || null,
                address: custAddress.trim() || null,
                schedule: new Date().toISOString(),
                preference_notification: true,
            };
            if (editingCustomer) {
                await updateCustomer(
                    editingCustomer.customer_id,
                    payload,
                    token,
                );
            } else {
                const created = await createCustomer(payload, token);
                if (created.data?.customer_id) {
                    setSelectedId(created.data.customer_id);
                }
            }
            setIsCustomerModalOpen(false);
            await loadCustomers(token);
        } catch (err: unknown) {
            setError(
                err instanceof Error
                    ? err.message
                    : "Gagal menyimpan pelanggan.",
            );
        }
    };

    const handleDeleteCustomer = async (customerId: string): Promise<void> => {
        try {
            await deleteCustomer(customerId, token);
            await loadCustomers(token);
        } catch (err: unknown) {
            setError(
                err instanceof Error
                    ? err.message
                    : "Gagal menghapus pelanggan.",
            );
        }
    };

    const handleDeleteCat = async (catId: string): Promise<void> => {
        try {
            await deleteCat(catId, token);
            await loadCustomerDetails(selectedId, token);
        } catch (err: unknown) {
            setError(
                err instanceof Error ? err.message : "Gagal menghapus kucing.",
            );
        }
    };

    const filteredCustomers = useMemo(() => {
        const q = search.trim().toLowerCase();
        if (!q) {
            return customers;
        }
        return customers.filter(
            (c) =>
                c.name.toLowerCase().includes(q) ||
                c.phone_number.toLowerCase().includes(q),
        );
    }, [customers, search]);

    const selectedCustomer = customers.find(
        (c) => c.customer_id === selectedId,
    );

    if (!token) {
        return null;
    }

    return (
        <BackofficeShell
            title="Direktori Pelanggan & Kucing"
            subtitle="Kelola profil pelanggan, data kucing, suhu vital klinis, dan riwayat kunjungan."
            onLogout={handleLogout}
            actions={
                <Button
                    type="button"
                    size="small"
                    variantStyle="filled"
                    onClick={() => openCustomerModal(null)}
                    leftIcon={<Plus className="size-4" />}
                >
                    Tambah Pelanggan
                </Button>
            }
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

            <div className="grid grid-cols-1 gap-6 lg:grid-cols-[340px_1fr]">
                {/* MASTER PANEL */}
                <section
                    aria-label="Daftar Pelanggan"
                    className="flex flex-col gap-3 rounded-2xl border border-grey-200 bg-surface-white p-4"
                >
                    <label htmlFor="search-customer" className="sr-only">
                        Cari pelanggan
                    </label>
                    <input
                        id="search-customer"
                        type="search"
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        placeholder="Cari nama atau WhatsApp…"
                        className="rounded-xl border border-grey-300 px-3 py-2 text-sm"
                    />

                    {loading ? (
                        <p className="text-sm text-grey-500">
                            Memuat pelanggan…
                        </p>
                    ) : filteredCustomers.length === 0 ? (
                        <p className="text-sm text-grey-500">
                            Pelanggan tidak ditemukan.
                        </p>
                    ) : (
                        <div className="flex flex-col gap-2">
                            {filteredCustomers.map((cust) => {
                                const active = cust.customer_id === selectedId;
                                return (
                                    <button
                                        key={cust.customer_id}
                                        type="button"
                                        onClick={() =>
                                            setSelectedId(cust.customer_id)
                                        }
                                        className={`flex flex-col items-start rounded-xl border p-3 text-left transition-colors ${
                                            active
                                                ? "border-primary-900 bg-primary-50"
                                                : "border-grey-200 bg-surface-white hover:bg-grey-50"
                                        }`}
                                    >
                                        <span className="font-quicksand text-sm font-bold text-primary-900">
                                            {cust.name}
                                        </span>
                                        <span className="tabular-nums font-nunito text-xs text-grey-600">
                                            {cust.phone_number}
                                        </span>
                                    </button>
                                );
                            })}
                        </div>
                    )}
                </section>

                {/* DETAIL PANEL */}
                <section
                    aria-label="Detail Pelanggan & Kucing"
                    className="flex flex-col gap-5 rounded-2xl border border-grey-200 bg-surface-white p-5"
                >
                    {!selectedCustomer ? (
                        <p className="text-sm text-grey-500">
                            Pilih pelanggan untuk melihat detail dan daftar
                            kucingnya.
                        </p>
                    ) : (
                        <>
                            <div className="flex flex-wrap items-start justify-between gap-3 border-b border-grey-100 pb-4">
                                <div>
                                    <h2 className="font-quicksand text-xl font-bold text-primary-900">
                                        {selectedCustomer.name}
                                    </h2>
                                    <p className="tabular-nums text-sm text-grey-600">
                                        {selectedCustomer.phone_number} •{" "}
                                        {selectedCustomer.address || "-"}
                                    </p>
                                </div>
                                <div className="flex gap-2">
                                    <Button
                                        type="button"
                                        size="small"
                                        variantStyle="outline"
                                        onClick={() =>
                                            openCustomerModal(selectedCustomer)
                                        }
                                        leftIcon={<Pencil className="size-4" />}
                                    >
                                        Edit
                                    </Button>
                                    <Button
                                        type="button"
                                        size="small"
                                        variantStyle="outline"
                                        onClick={() =>
                                            void handleDeleteCustomer(
                                                selectedCustomer.customer_id,
                                            )
                                        }
                                        leftIcon={<Trash2 className="size-4" />}
                                    >
                                        Hapus
                                    </Button>
                                </div>
                            </div>

                            <div className="flex items-center justify-between">
                                <h3 className="flex items-center gap-2 font-quicksand text-lg font-bold text-primary-900">
                                    <Cat className="size-5" />
                                    <span>Kucing Milik Pelanggan ({cats.length})</span>
                                </h3>
                                <Button
                                    type="button"
                                    size="small"
                                    variantStyle="filled"
                                    onClick={() => {
                                        setEditingCat(null);
                                        setIsCatModalOpen(true);
                                    }}
                                    leftIcon={<Plus className="size-4" />}
                                >
                                    Tambah Kucing
                                </Button>
                            </div>

                            {cats.length === 0 ? (
                                <p className="rounded-xl border border-grey-200 bg-grey-50 p-4 text-sm text-grey-600">
                                    Belum ada data kucing terdaftar untuk
                                    pelanggan ini.
                                </p>
                            ) : (
                                <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                                    {cats.map((cat) => {
                                        const t = cat.vital_temperature;
                                        const normal =
                                            t !== null && t >= 37.8 && t <= 39.2;
                                        return (
                                            <article
                                                key={cat.cat_id}
                                                className="flex flex-col justify-between gap-2 rounded-xl border border-grey-200 p-4"
                                            >
                                                <div>
                                                    <div className="flex items-center justify-between gap-2">
                                                        <strong className="font-quicksand text-base text-primary-900">
                                                            {cat.name}
                                                        </strong>
                                                        {t !== null && (
                                                            <Badge
                                                                size="small"
                                                                badgeState={
                                                                    normal
                                                                        ? "success"
                                                                        : "error"
                                                                }
                                                                variantStyle="outline"
                                                                label={`${t}°C ${normal ? "Normal" : "Abnormal"}`}
                                                            />
                                                        )}
                                                    </div>
                                                    <p className="tabular-nums mt-1 text-xs text-grey-600">
                                                        Ras: {cat.breeds || "-"} •
                                                        Berat: {cat.weight} kg •
                                                        Temperamen:{" "}
                                                        {cat.tempramen ||
                                                            "Normal"}
                                                    </p>
                                                    {cat.medical_history && (
                                                        <p className="mt-1 text-xs text-grey-500">
                                                            Catatan:{" "}
                                                            {cat.medical_history}
                                                        </p>
                                                    )}
                                                </div>
                                                <div className="flex justify-end gap-2 pt-2">
                                                    <Button
                                                        type="button"
                                                        size="small"
                                                        variantStyle="outline"
                                                        onClick={() => {
                                                            setEditingCat(cat);
                                                            setIsCatModalOpen(
                                                                true,
                                                            );
                                                        }}
                                                    >
                                                        Edit
                                                    </Button>
                                                    <Button
                                                        type="button"
                                                        size="small"
                                                        variantStyle="outline"
                                                        onClick={() =>
                                                            void handleDeleteCat(
                                                                cat.cat_id,
                                                            )
                                                        }
                                                    >
                                                        Hapus
                                                    </Button>
                                                </div>
                                            </article>
                                        );
                                    })}
                                </div>
                            )}

                            <div>
                                <h3 className="font-quicksand text-base font-bold text-primary-900">
                                    Riwayat Reservasi ({reservations.length})
                                </h3>
                                {reservations.length === 0 ? (
                                    <p className="mt-1 text-xs text-grey-500">
                                        Belum ada riwayat reservasi.
                                    </p>
                                ) : (
                                    <div className="mt-2 flex flex-col gap-2">
                                        {reservations.map((r) => (
                                            <div
                                                key={r.reservation_id}
                                                className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-grey-200 bg-grey-50 px-3 py-2 text-xs"
                                            >
                                                <span className="font-bold text-primary-900">
                                                    {r.reservation_id} •{" "}
                                                    {r.service_id}
                                                </span>
                                                <span className="tabular-nums text-grey-700">
                                                    {r.work_status} • Rp{" "}
                                                    {r.total_bill.toLocaleString(
                                                        "id-ID",
                                                    )}{" "}
                                                    ({r.paymen_status})
                                                </span>
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </div>
                        </>
                    )}
                </section>
            </div>

            <Modal
                isOpen={isCustomerModalOpen}
                onClose={() => setIsCustomerModalOpen(false)}
                title={
                    editingCustomer ? "Edit Pelanggan" : "Tambah Pelanggan Baru"
                }
                className="max-w-[480px]"
            >
                <form
                    onSubmit={(e) => void handleSaveCustomer(e)}
                    className="flex flex-col gap-3"
                >
                    <div className="flex flex-col gap-1">
                        <label
                            htmlFor="cust-name"
                            className="text-sm font-bold text-primary-900"
                        >
                            Nama Lengkap
                        </label>
                        <input
                            id="cust-name"
                            type="text"
                            required
                            value={custName}
                            onChange={(e) => setCustName(e.target.value)}
                            className="rounded-xl border border-grey-300 px-3 py-2 text-sm"
                        />
                    </div>
                    <div className="flex flex-col gap-1">
                        <label
                            htmlFor="cust-phone"
                            className="text-sm font-bold text-primary-900"
                        >
                            Nomor WhatsApp
                        </label>
                        <input
                            id="cust-phone"
                            type="tel"
                            required
                            value={custPhone}
                            onChange={(e) => setCustPhone(e.target.value)}
                            className="tabular-nums rounded-xl border border-grey-300 px-3 py-2 text-sm"
                        />
                    </div>
                    <div className="flex flex-col gap-1">
                        <label
                            htmlFor="cust-email"
                            className="text-sm font-bold text-primary-900"
                        >
                            Email (Opsional)
                        </label>
                        <input
                            id="cust-email"
                            type="email"
                            value={custEmail}
                            onChange={(e) => setCustEmail(e.target.value)}
                            className="rounded-xl border border-grey-300 px-3 py-2 text-sm"
                        />
                    </div>
                    <div className="flex flex-col gap-1">
                        <label
                            htmlFor="cust-address"
                            className="text-sm font-bold text-primary-900"
                        >
                            Alamat
                        </label>
                        <textarea
                            id="cust-address"
                            rows={2}
                            value={custAddress}
                            onChange={(e) => setCustAddress(e.target.value)}
                            className="rounded-xl border border-grey-300 px-3 py-2 text-sm"
                        />
                    </div>
                    <div className="flex justify-end gap-2 pt-2">
                        <Button
                            type="button"
                            size="small"
                            variantStyle="outline"
                            onClick={() => setIsCustomerModalOpen(false)}
                        >
                            Batal
                        </Button>
                        <Button
                            type="submit"
                            size="small"
                            variantStyle="filled"
                        >
                            Simpan Pelanggan
                        </Button>
                    </div>
                </form>
            </Modal>

            {selectedCustomer && (
                <CatFormModal
                    isOpen={isCatModalOpen}
                    token={token}
                    customerId={selectedCustomer.customer_id}
                    editingCat={editingCat}
                    onClose={() => setIsCatModalOpen(false)}
                    onSuccess={() =>
                        void loadCustomerDetails(
                            selectedCustomer.customer_id,
                            token,
                        )
                    }
                />
            )}
        </BackofficeShell>
    );
};

export default CustomersDirectoryPage;
