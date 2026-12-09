/* ==========================================================================
   IMPORTS & UTILITIES
   ========================================================================== */
import React, { useCallback, useEffect, useState } from "react";
import {
    AlertCircle,
    ImageOff,
    LogOut,
    Pencil,
    RefreshCw,
    Trash2,
} from "lucide-react";
import Button from "@/components/Button";
import Badge from "@/components/Badge";
import LoginForm from "@/features/auth/LoginForm";
import { ApiError } from "@/services/api";
import { deleteService, getServices } from "@/services/serviceApi";
import type { BackendService } from "@/services/types";
import ServiceUploadForm from "./_components/ServiceUploadForm";

const TOKEN_STORAGE_KEY = "dr_meow_admin_jwt";

/* ==========================================================================
   MAIN COMPONENT
   ========================================================================== */
/**
 * Authenticated Admin Dashboard for managing services and verifying uploaded images.
 */
export const DashboardPage: React.FC = () => {
    const [token, setToken] = useState<string>(() => {
        return sessionStorage.getItem(TOKEN_STORAGE_KEY) ?? "";
    });

    const [services, setServices] = useState<BackendService[]>([]);
    const [loadingList, setLoadingList] = useState(false);
    const [listError, setListError] = useState<string | null>(null);
    const [editingService, setEditingService] = useState<BackendService | null>(
        null,
    );

    const loadServices = useCallback(async (activeToken: string) => {
        setLoadingList(true);
        setListError(null);
        try {
            const res = await getServices(false, activeToken);
            setServices(Array.isArray(res.data) ? res.data : []);
        } catch (err: unknown) {
            if (err instanceof ApiError && err.status === 401) {
                sessionStorage.removeItem(TOKEN_STORAGE_KEY);
                setToken("");
                setServices([]);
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
    }, []);

    useEffect(() => {
        if (token) {
            void loadServices(token);
        }
    }, [token, loadServices]);

    const handleLoginSuccess = (accessToken: string): void => {
        sessionStorage.setItem(TOKEN_STORAGE_KEY, accessToken);
        setToken(accessToken);
    };

    const handleLogout = (): void => {
        sessionStorage.removeItem(TOKEN_STORAGE_KEY);
        setToken("");
        setServices([]);
        setEditingService(null);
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
                sessionStorage.removeItem(TOKEN_STORAGE_KEY);
                setToken("");
                setServices([]);
                return;
            }
            setListError(
                err instanceof Error ? err.message : "Gagal menghapus layanan.",
            );
        }
    };

    if (!token) {
        return (
            <main className="flex min-h-screen items-center justify-center bg-surface-grey px-4 py-12">
                <LoginForm
                    title="Admin Dashboard — DR. MEOWW"
                    subtitle="Masuk dengan akun admin untuk mengelola layanan & gambar."
                    submitLabel="Masuk Admin"
                    onLoginSuccess={handleLoginSuccess}
                />
            </main>
        );
    }
    
    return (
        <main className="min-h-screen overflow-x-clip bg-surface-grey px-4 py-8">
            <div className="mx-auto flex w-full max-w-[1140px] flex-col gap-8">
                <header className="flex flex-wrap items-center justify-between gap-4">
                    <div>
                        <h1 className="font-quicksand text-2xl font-bold text-primary-700">
                            Manajemen Layanan & Gambar — DR. MEOWW
                        </h1>
                        <p className="font-nunito text-sm text-grey-500">
                            Area khusus admin terautentikasi JWT.
                        </p>
                    </div>
                    <div className="flex items-center gap-2">
                        <Button
                            type="button"
                            size="small"
                            variantStyle="outline"
                            onClick={() => void loadServices(token)}
                            leftIcon={<RefreshCw className="size-4" />}
                        >
                            Muat Ulang
                        </Button>
                        <Button
                            type="button"
                            size="small"
                            variantStyle="outline"
                            onClick={handleLogout}
                            leftIcon={<LogOut className="size-4" />}
                        >
                            Keluar
                        </Button>
                    </div>
                </header>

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
                            Memuat daftar layanan...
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
                                                <span className="font-nunito text-sm font-bold text-text-accent">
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
                                                onClick={() =>
                                                    handleEdit(service)
                                                }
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
                                                    void handleDelete(
                                                        service.id,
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
                            ))}
                        </div>
                    )}
                </section>
            </div>
        </main>
    );
};

export default DashboardPage;
