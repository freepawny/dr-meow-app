/* ==========================================================================
   IMPORTS & UTILITIES
   ========================================================================== */
import React, { useEffect, useState } from "react";
import { AlertCircle } from "lucide-react";
import Button from "@/components/Button";
import Modal from "@/components/Modal";
import { ApiError } from "@/services/api";
import { createCat, updateCat } from "@/services/reservationApi";
import type { BackendCat } from "@/services/types";

/* ==========================================================================
   TYPES & INTERFACES
   ========================================================================== */
export interface CatFormModalProps {
    /** Whether the modal is open. */
    isOpen: boolean;
    /** Active JWT bearer token. */
    token: string;
    /** Customer ID owning the cat record. */
    customerId: string;
    /** Existing cat record when editing; null when creating. */
    editingCat: BackendCat | null;
    /** Close handler. */
    onClose: () => void;
    /** Success callback after save. */
    onSuccess: () => void;
}

const TEMPERAMENT_OPTIONS = ["Normal", "Penakut", "Agresif"];

/* ==========================================================================
   MAIN COMPONENT
   ========================================================================== */
/**
 * Modal form for creating or updating a cat profile including clinical vital temperature.
 */
export const CatFormModal: React.FC<CatFormModalProps> = ({
    isOpen,
    token,
    customerId,
    editingCat,
    onClose,
    onSuccess,
}) => {
    const [name, setName] = useState("");
    const [breed, setBreed] = useState("");
    const [weightKg, setWeightKg] = useState("3");
    const [ageYears, setAgeYears] = useState("1");
    const [vitalTemp, setVitalTemp] = useState("38.4");
    const [tempramen, setTempramen] = useState("Normal");
    const [medicalHistory, setMedicalHistory] = useState("");

    const [submitting, setSubmitting] = useState(false);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        setError(null);
        if (editingCat) {
            setName(editingCat.name);
            setBreed(editingCat.breeds ?? "");
            setWeightKg(String(editingCat.weight ?? 0));
            setAgeYears("1");
            setVitalTemp(
                editingCat.vital_temperature !== null
                    ? String(editingCat.vital_temperature)
                    : "",
            );
            setTempramen(editingCat.tempramen || "Normal");
            setMedicalHistory(editingCat.medical_history ?? "");
        } else {
            setName("");
            setBreed("Domestik");
            setWeightKg("3");
            setAgeYears("1");
            setVitalTemp("38.4");
            setTempramen("Normal");
            setMedicalHistory("");
        }
    }, [editingCat, isOpen]);

    const parsedTemp = vitalTemp.trim() === "" ? null : Number(vitalTemp);
    const isTempAbnormal =
        parsedTemp !== null &&
        !Number.isNaN(parsedTemp) &&
        (parsedTemp < 37.8 || parsedTemp > 39.2);

    const handleSubmit = async (
        e: React.FormEvent<HTMLFormElement>,
    ): Promise<void> => {
        e.preventDefault();
        setSubmitting(true);
        setError(null);

        try {
            const payload = {
                customer_id: customerId,
                name: name.trim(),
                breed: breed.trim() || null,
                weight_kg: Number(weightKg) || 0,
                age_years: ageYears ? Number(ageYears) : null,
                vital_temperature: parsedTemp,
                tempramen,
                medical_history: medicalHistory.trim() || null,
            };

            if (editingCat) {
                await updateCat(editingCat.cat_id, payload, token);
            } else {
                await createCat(payload, token);
            }
            onSuccess();
            onClose();
        } catch (err: unknown) {
            setError(
                err instanceof ApiError || err instanceof Error
                    ? err.message
                    : "Gagal menyimpan data kucing.",
            );
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <Modal
            isOpen={isOpen}
            onClose={onClose}
            title={
                editingCat
                    ? `Edit Kucing: ${editingCat.name}`
                    : "Tambah Profil Kucing"
            }
            className="max-w-[520px]"
        >
            <form
                onSubmit={(e) => void handleSubmit(e)}
                className="flex flex-col gap-3.5"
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

                {isTempAbnormal && (
                    <div
                        role="alert"
                        className="rounded-xl border border-red-300 bg-red-50 p-3 text-xs font-semibold text-red-700"
                    >
                        Peringatan Klinis: Suhu di luar ambang normal
                        (37,8°C–39,2°C). Perawatan wajib ditunda atau dijadwalkan
                        ulang.
                    </div>
                )}

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <div className="flex flex-col gap-1">
                        <label
                            htmlFor="cat-name"
                            className="text-sm font-bold text-primary-900"
                        >
                            Nama Kucing
                        </label>
                        <input
                            id="cat-name"
                            type="text"
                            required
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            placeholder="Mochi…"
                            className="rounded-xl border border-grey-300 px-3 py-2 text-sm"
                        />
                    </div>

                    <div className="flex flex-col gap-1">
                        <label
                            htmlFor="cat-breed"
                            className="text-sm font-bold text-primary-900"
                        >
                            Ras
                        </label>
                        <input
                            id="cat-breed"
                            type="text"
                            value={breed}
                            onChange={(e) => setBreed(e.target.value)}
                            placeholder="Persia / Domestik…"
                            className="rounded-xl border border-grey-300 px-3 py-2 text-sm"
                        />
                    </div>
                </div>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                    <div className="flex flex-col gap-1">
                        <label
                            htmlFor="cat-weight"
                            className="text-sm font-bold text-primary-900"
                        >
                            Berat (kg)
                        </label>
                        <input
                            id="cat-weight"
                            type="number"
                            step="0.1"
                            min={0}
                            value={weightKg}
                            onChange={(e) => setWeightKg(e.target.value)}
                            className="tabular-nums rounded-xl border border-grey-300 px-3 py-2 text-sm"
                        />
                    </div>

                    <div className="flex flex-col gap-1">
                        <label
                            htmlFor="cat-temp"
                            className="text-sm font-bold text-primary-900"
                        >
                            Suhu Vital (°C)
                        </label>
                        <input
                            id="cat-temp"
                            type="number"
                            step="0.1"
                            value={vitalTemp}
                            onChange={(e) => setVitalTemp(e.target.value)}
                            placeholder="38.4"
                            className="tabular-nums rounded-xl border border-grey-300 px-3 py-2 text-sm"
                        />
                    </div>

                    <div className="flex flex-col gap-1">
                        <label
                            htmlFor="cat-temp-cat"
                            className="text-sm font-bold text-primary-900"
                        >
                            Temperamen
                        </label>
                        <select
                            id="cat-temp-cat"
                            value={tempramen}
                            onChange={(e) => setTempramen(e.target.value)}
                            className="rounded-xl border border-grey-300 bg-surface-white px-3 py-2 text-sm"
                        >
                            {TEMPERAMENT_OPTIONS.map((t) => (
                                <option key={t} value={t}>
                                    {t}
                                </option>
                            ))}
                        </select>
                    </div>
                </div>

                <div className="flex flex-col gap-1">
                    <label
                        htmlFor="cat-med"
                        className="text-sm font-bold text-primary-900"
                    >
                        Riwayat Medis / Kondisi Khusus
                    </label>
                    <textarea
                        id="cat-med"
                        rows={2}
                        value={medicalHistory}
                        onChange={(e) => setMedicalHistory(e.target.value)}
                        placeholder="Catatan kutu, jamur, alergi, atau gimbal…"
                        className="rounded-xl border border-grey-300 px-3 py-2 text-sm"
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
                        disabled={submitting}
                        aria-disabled={submitting}
                    >
                        {submitting ? "Menyimpan…" : "Simpan Kucing"}
                    </Button>
                </div>
            </form>
        </Modal>
    );
};

export default CatFormModal;
