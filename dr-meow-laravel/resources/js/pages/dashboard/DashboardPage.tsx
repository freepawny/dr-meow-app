/* ==========================================================================
   IMPORTS & UTILITIES
   ========================================================================== */
import React, { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
    AlertCircle,
    ImageOff,
    Pencil,
    RefreshCw,
    Trash2,
} from "lucide-react";
import Button from "@/components/Button";
import Badge from "@/components/Badge";
import { ApiError } from "@/services/api";
import {
    clearAuthSession,
    getStoredToken,
    logoutSession,
} from "@/services/authApi";
import { deleteService, getServices } from "@/services/serviceApi";
import type { BackendService } from "@/services/types";
import BackofficeShell from "./_components/BackofficeShell";
import ServiceUploadForm from "./_components/ServiceUploadForm";

/* ==========================================================================
   MAIN COMPONENT
   ========================================================================== */
/**
 * Authenticated Admin Dashboard for managing services and verifying uploaded images.
 */
export const DashboardPage: React.FC = () => {
    const navigate = useNavigate();
    const [token, setToken] = useState<string>(() => getStoredToken());

    const [services, setServices] = useState<BackendService[]>([]);
    const [loadingList, setLoadingList] = useState(false);
    const [listError, setListError] = useState<string | null>(null);
    const [editingService, setEditingService] = useState<BackendService | null>(
        null,
    );

    const clearSessionAndRedirect = useCallback(() => {
        clearAuthSession();
        setToken("");
        setServices([]);
        setEditingService(null);
        navigate("/login", { replace: true });
    }, [navigate]);

    const loadServices = useCallback(
        async (activeToken: string) => {
            setLoadingList(true);
            setListError(null);
            try {
                const res = await getServices(false, activeToken);
                setServices(Array.isArray(res.data) ? res.data : []);
            } catch (err: unknown) {
                if (err instanceof ApiError && err.status === 401) {
                    clearSessionAndRedirect();
                    return;
                }
                setListError(
                    err instanceof Error
                        ? err.message
                        : "Gagal memuat daftar layanan.",
                );
            } finally {
                setLoadingList(false);
            }
        },
        [clearSessionAndRedirect],
    );

    useEffect(() => {
        if (!token) {
            navigate("/login", { replace: true });
            return;
        }
        void loadServices(token);
    }, [token, loadServices, navigate]);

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

    const handleEdit = (service: BackendService): void => {
        setEditingService(service);
        window.scrollTo({ top: 0, behavior: "smooth" });
    };

    const handleDelete = async (id: string): Promise<void> => {
        try {
            await deleteService(id, token);
            if (editingService?.id === id) {
                setEditingService(null);
            }
            await loadServices(token);
        } catch (err: unknown) {
            if (err instanceof ApiError && err.status === 401) {
                clearSessionAndRedirect();
                return;
            }
            setListError(
                err instanceof Error ? err.message : "Gagal menghapus layanan.",
            );
        }
    };

    if (!token) {
        return null;
    }
    
    return (
        <BackofficeShell
            title="Manajemen Layanan & Gambar"
            subtitle="Kelola katalog layanan utama, tarif, dan upload gambar ke storage lokal."
            onLogout={handleLogout}
            actions={
                <Button
                    type="button"
                    size="small"
                    variantStyle="outline"
                    onClick={() => void loadServices(token)}
                    leftIcon={<RefreshCw className="size-4" />}
                >
                    Muat Ulang
                </Button>
            }
        >
            <ServiceUploadForm
                token={token}
                editingService={editingService}
                onCancelEdit={() => setEditingService(null)}
                onSuccess={() => {
                    setEditingService(null);
                    void loadServices(token);
                }}
            />

            <section
                aria-label="Daftar Layanan Tersimpan"
                className="flex flex-col gap-4"
            >
                <h2 className="font-quicksand text-xl font-bold text-primary-700">
                    Daftar Layanan ({services.length})
                </h2>

                {listError && (
                    <div
                        role="alert"
                        className="flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700"
                    >
                        <AlertCircle className="mt-0.5 size-4 shrink-0" />
                        <span>{listError}</span>
                    </div>
                )}

                {loadingList ? (
                    <p className="font-nunito text-sm text-grey-500">
                        Memuat daftar layanan…
                    </p>
                ) : services.length === 0 ? (
                    <p className="font-nunito text-sm text-grey-500">
                        Belum ada layanan tersimpan.
                    </p>
                ) : (
                    <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
                        {services.map((service) => (
                            <article
                                key={service.id}
                                className="flex flex-col overflow-hidden rounded-xl border border-grey-200 bg-surface-white shadow-sm"
                            >
                                {service.image_url ? (
                                    <img
                                        src={service.image_url}
                                        alt={service.name}
                                        loading="lazy"
                                        className="h-44 w-full object-cover"
                                    />
                                ) : (
                                    <div className="flex h-44 w-full flex-col items-center justify-center gap-1 bg-grey-100 text-grey-400">
                                        <ImageOff className="size-6" />
                                        <span className="text-xs">
                                            Belum ada gambar
                                        </span>
                                    </div>
                                )}

                                <div className="flex flex-1 flex-col justify-between gap-3 p-4">
                                    <div className="flex flex-col gap-2">
                                        <div className="flex items-center justify-between gap-2">
                                            <Badge
                                                size="small"
                                                badgeState="default"
                                                variantStyle="outline"
                                                label={
                                                    service.category ||
                                                    "service"
                                                }
                                            />
                                            <span className="tabular-nums font-nunito text-sm font-bold text-text-accent">
                                                Rp{" "}
                                                {service.base_price.toLocaleString(
                                                    "id-ID",
                                                )}
                                            </span>
                                        </div>
                                        <h3 className="font-quicksand text-lg font-bold text-primary-700">
                                            {service.name}
                                        </h3>
                                        {service.description && (
                                            <p className="font-nunito text-sm text-grey-600">
                                                {service.description}
                                            </p>
                                        )}
                                    </div>

                                    <div className="flex justify-end gap-2 pt-2">
                                        <Button
                                            type="button"
                                            size="small"
                                            variantStyle="outline"
                                            onClick={() => handleEdit(service)}
                                            leftIcon={
                                                <Pencil className="size-4" />
                                            }
                                        >
                                            Edit
                                        </Button>
                                        <Button
                                            type="button"
                                            size="small"
                                            variantStyle="outline"
                                            onClick={() =>
                                                void handleDelete(service.id)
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
                        ))}
                    </div>
                )}
            </section>
        </BackofficeShell>
    );
};

export default DashboardPage;
