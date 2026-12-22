/* ==========================================================================
   IMPORTS & UTILITIES
   ========================================================================== */
import React, { useEffect, useRef, useState } from "react";
import { AlertCircle, Upload } from "lucide-react";
import Button from "@/components/Button";
import { ApiError } from "@/services/api";
import { createService, updateService } from "@/services/serviceApi";
import type { BackendService } from "@/services/types";

/* ==========================================================================
   TYPES & INTERFACES
   ========================================================================== */
export interface ServiceUploadFormProps {
    /** Active JWT bearer token for authenticated upload request. */
    token: string;
    /** Service currently being edited; null/undefined creates a new service. */
    editingService?: BackendService | null;
    /** Callback invoked when user cancels edit mode. */
    onCancelEdit?: () => void;
    /** Callback invoked after a service is successfully uploaded or updated. */
    onSuccess: () => void;
}

type ServiceCategory = "grooming" | "hotel" | "catsitter" | "clinic" | "styling";

const VALID_CATEGORIES: ServiceCategory[] = [
    "grooming",
    "hotel",
    "catsitter",
    "clinic",
    "styling",
];

/* ==========================================================================
   MAIN COMPONENT
   ========================================================================== */
/**
 * Admin form for creating or updating a service with a multipart/form-data image upload.
 */
export const ServiceUploadForm: React.FC<ServiceUploadFormProps> = ({
    token,
    editingService = null,
    onCancelEdit,
    onSuccess,
}) => {
    const fileInputRef = useRef<HTMLInputElement | null>(null);
    const isEditing = Boolean(editingService);

    const [name, setName] = useState("");
    const [category, setCategory] = useState<ServiceCategory>("grooming");
    const [price, setPrice] = useState("");
    const [description, setDescription] = useState("");
    const [imageFile, setImageFile] = useState<File | null>(null);
    const [previewUrl, setPreviewUrl] = useState<string | null>(null);
    const [submitting, setSubmitting] = useState(false);
    const [errorMessage, setErrorMessage] = useState<string | null>(null);
    const [successMessage, setSuccessMessage] = useState<string | null>(null);
    const [fieldErrors, setFieldErrors] = useState<Record<string, string[]>>(
        {},
    );

    useEffect(() => {
        setErrorMessage(null);
        setFieldErrors({});
        setImageFile(null);
        if (fileInputRef.current) {
            fileInputRef.current.value = "";
        }

        if (editingService) {
            const matchedCategory = VALID_CATEGORIES.includes(
                editingService.category as ServiceCategory,
            )
                ? (editingService.category as ServiceCategory)
                : "grooming";
            setName(editingService.name);
            setCategory(matchedCategory);
            setPrice(String(editingService.base_price));
            setDescription(editingService.description ?? "");
            setSuccessMessage(null);
        } else {
            setName("");
            setCategory("grooming");
            setPrice("");
            setDescription("");
        }
    }, [editingService]);

    useEffect(() => {
        if (!imageFile) {
            setPreviewUrl(null);
            return;
        }
        const objectUrl = URL.createObjectURL(imageFile);
        setPreviewUrl(objectUrl);
        return () => URL.revokeObjectURL(objectUrl);
    }, [imageFile]);

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>): void => {
        setImageFile(e.target.files?.[0] ?? null);
        setFieldErrors((prev) => {
            const next = { ...prev };
            delete next.image;
            return next;
        });
    };

    const handleSubmit = async (
        e: React.FormEvent<HTMLFormElement>,
    ): Promise<void> => {
        e.preventDefault();
        setSubmitting(true);
        setErrorMessage(null);
        setSuccessMessage(null);
        setFieldErrors({});

        try {
            const formData = new FormData();
            formData.append("name", name.trim());
            formData.append("category", category);
            formData.append("price", price);
            if (description.trim()) {
                formData.append("description", description.trim());
            }
            if (imageFile) {
                formData.append("image", imageFile);
            }

            if (editingService) {
                await updateService(editingService.id, formData, token);
                setSuccessMessage("Layanan berhasil diperbarui.");
            } else {
                await createService(formData, token);
                setName("");
                setCategory("grooming");
                setPrice("");
                setDescription("");
                setSuccessMessage("Layanan dan gambar berhasil diunggah.");
            }

            setImageFile(null);
            if (fileInputRef.current) {
                fileInputRef.current.value = "";
            }
            onSuccess();
        } catch (err: unknown) {
            if (err instanceof ApiError) {
                setErrorMessage(err.message);
                if (err.errors && !Array.isArray(err.errors)) {
                    const normalized: Record<string, string[]> = {};
                    Object.entries(err.errors).forEach(([field, val]) => {
                        normalized[field] = Array.isArray(val) ? val : [val];
                    });
                    setFieldErrors(normalized);
                }
            } else if (err instanceof Error) {
                setErrorMessage(err.message);
            } else {
                setErrorMessage("Gagal mengunggah layanan.");
            }
        } finally {
            setSubmitting(false);
        }
    };

    const activePreviewUrl = previewUrl ?? editingService?.image_url ?? null;

    return (
        <section
            aria-label={isEditing ? "Form Edit Layanan" : "Form Upload Layanan"}
            className="rounded-xl border border-grey-200 bg-surface-white p-6 shadow-sm"
        >
            <h2 className="font-quicksand text-xl font-bold text-primary-700">
                {isEditing
                    ? `Edit Layanan: ${editingService?.name ?? ""}`
                    : "Tambah Layanan & Upload Gambar"}
            </h2>
            <p className="mt-1 font-nunito text-sm text-grey-500">
                Format gambar JPG/PNG/WebP, ukuran maksimal 2 MB
                (multipart/form-data).
            </p>

            <form
                onSubmit={(e) => void handleSubmit(e)}
                className="mt-5 flex flex-col gap-4"
            >
                {errorMessage && (
                    <div
                        role="alert"
                        className="flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700"
                    >
                        <AlertCircle className="mt-0.5 size-4 shrink-0" />
                        <span>{errorMessage}</span>
                    </div>
                )}

                {successMessage && (
                    <div
                        role="status"
                        className="rounded-lg border border-green-200 bg-green-50 p-3 text-sm text-green-700"
                    >
                        {successMessage}
                    </div>
                )}

                <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                    <div className="flex flex-col gap-1">
                        <label
                            htmlFor="svc-name"
                            className="text-sm font-bold text-primary-700"
                        >
                            Nama Layanan
                        </label>
                        <input
                            id="svc-name"
                            type="text"
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            placeholder="Contoh: Grooming Spa"
                            aria-invalid={Boolean(fieldErrors.name)}
                            className="rounded-lg border border-grey-300 px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-400"
                        />
                        {fieldErrors.name && (
                            <p role="alert" className="text-xs text-red-600">
                                {fieldErrors.name[0]}
                            </p>
                        )}
                    </div>

                    <div className="flex flex-col gap-1">
                        <label
                            htmlFor="svc-category"
                            className="text-sm font-bold text-primary-700"
                        >
                            Kategori
                        </label>
                        <select
                            id="svc-category"
                            value={category}
                            onChange={(e) =>
                                setCategory(e.target.value as ServiceCategory)
                            }
                            className="rounded-lg border border-grey-300 px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-400"
                        >
                            <option value="grooming">Grooming</option>
                            <option value="hotel">Hotel (Penitipan)</option>
                            <option value="catsitter">Cat Sitter</option>
                            <option value="clinic">Clinic</option>
                            <option value="styling">Styling</option>
                        </select>
                    </div>

                    <div className="flex flex-col gap-1">
                        <label
                            htmlFor="svc-price"
                            className="text-sm font-bold text-primary-700"
                        >
                            Harga (IDR)
                        </label>
                        <input
                            id="svc-price"
                            type="number"
                            min={0}
                            value={price}
                            onChange={(e) => setPrice(e.target.value)}
                            placeholder="65000"
                            aria-invalid={Boolean(fieldErrors.price)}
                            className="rounded-lg border border-grey-300 px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-400"
                        />
                        {fieldErrors.price && (
                            <p role="alert" className="text-xs text-red-600">
                                {fieldErrors.price[0]}
                            </p>
                        )}
                    </div>
                </div>

                <div className="flex flex-col gap-1">
                    <label
                        htmlFor="svc-desc"
                        className="text-sm font-bold text-primary-700"
                    >
                        Deskripsi (Opsional)
                    </label>
                    <textarea
                        id="svc-desc"
                        rows={2}
                        value={description}
                        onChange={(e) => setDescription(e.target.value)}
                        placeholder="Deskripsi singkat paket layanan..."
                        className="rounded-lg border border-grey-300 px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-400"
                    />
                </div>

                <div className="flex flex-col gap-1">
                    <label
                        htmlFor="svc-image"
                        className="text-sm font-bold text-primary-700"
                    >
                        {isEditing
                            ? "Gambar Layanan (Opsional — biarkan kosong untuk mempertahankan gambar lama)"
                            : "Gambar Layanan (Wajib, maks. 2 MB)"}
                    </label>
                    <input
                        ref={fileInputRef}
                        id="svc-image"
                        type="file"
                        accept="image/*"
                        onChange={handleFileChange}
                        aria-invalid={Boolean(fieldErrors.image)}
                        className="rounded-lg border border-grey-300 px-3 py-2 text-sm file:mr-3 file:rounded-md file:border-0 file:bg-primary-100 file:px-3 file:py-1 file:text-xs file:font-bold file:text-primary-700"
                    />
                    {fieldErrors.image && (
                        <p role="alert" className="text-xs text-red-600">
                            {fieldErrors.image[0]}
                        </p>
                    )}
                    {activePreviewUrl && (
                        <img
                            src={activePreviewUrl}
                            alt="Preview gambar layanan"
                            className="mt-2 h-40 w-full max-w-xs rounded-lg border border-grey-200 object-cover"
                        />
                    )}
                </div>

                <div className="flex justify-end gap-2">
                    {isEditing && onCancelEdit && (
                        <Button
                            type="button"
                            size="medium"
                            variantStyle="outline"
                            onClick={onCancelEdit}
                            disabled={submitting}
                        >
                            Batal Edit
                        </Button>
                    )}
                    <Button
                        type="submit"
                        size="medium"
                        variantStyle="filled"
                        disabled={submitting}
                        aria-disabled={submitting}
                        leftIcon={<Upload className="size-4" />}
                    >
                        {submitting
                            ? "Menyimpan..."
                            : isEditing
                              ? "Simpan Perubahan"
                              : "Simpan & Upload Layanan"}
                    </Button>
                </div>
            </form>
        </section>
    );
};

export default ServiceUploadForm;
