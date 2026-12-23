/* ==========================================================================
   IMPORTS & UTILITIES
   ========================================================================== */
import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { AlertCircle } from "lucide-react";
import Button from "@/components/Button";
import SwitchField from "@/components/SwitchField";
import { ApiError } from "@/services/api";
import { registerCustomer, saveAuthSession } from "@/services/authApi";

/* ==========================================================================
   MAIN COMPONENT
   ========================================================================== */
/**
 * Customer registration page (PUB-03) connected to `POST /api/register`.
 */
export const RegisterPage: React.FC = () => {
    const navigate = useNavigate();

    const [name, setName] = useState("");
    const [phone, setPhone] = useState("");
    const [email, setEmail] = useState("");
    const [address, setAddress] = useState("");
    const [password, setPassword] = useState("");
    const [passwordConfirmation, setPasswordConfirmation] = useState("");
    const [notifyH1, setNotifyH1] = useState(true);

    const [submitting, setSubmitting] = useState(false);
    const [errorMessage, setErrorMessage] = useState<string | null>(null);
    const [fieldErrors, setFieldErrors] = useState<Record<string, string[]>>(
        {},
    );

    const handleSubmit = async (
        e: React.FormEvent<HTMLFormElement>,
    ): Promise<void> => {
        e.preventDefault();
        setSubmitting(true);
        setErrorMessage(null);
        setFieldErrors({});

        try {
            const res = await registerCustomer({
                name: name.trim(),
                phone: phone.trim(),
                email: email.trim(),
                address: address.trim(),
                password,
                password_confirmation: passwordConfirmation,
                preference_notification: notifyH1,
            });
            saveAuthSession(res.access_token, res.user);
            navigate("/portal", { replace: true });
        } catch (err: unknown) {
            if (err instanceof ApiError) {
                setErrorMessage(err.message);
                if (err.errors && !Array.isArray(err.errors)) {
                    const normalized: Record<string, string[]> = {};
                    Object.entries(err.errors).forEach(([key, val]) => {
                        normalized[key] = Array.isArray(val) ? val : [val];
                    });
                    setFieldErrors(normalized);
                }
            } else {
                setErrorMessage(
                    err instanceof Error
                        ? err.message
                        : "Gagal mendaftarkan akun.",
                );
            }
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <main className="flex min-h-screen flex-col items-center justify-center gap-4 bg-yellow-50 px-4 py-10">
            <section
                aria-label="Form Registrasi Pelanggan"
                className="w-full max-w-lg rounded-3xl border border-primary-900 bg-surface-white p-6"
            >
                <h1 className="font-quicksand text-2xl font-bold text-primary-900">
                    Daftar Pelanggan — DR.&nbsp;MEOWW
                </h1>
                <p className="mt-1 font-nunito text-sm text-grey-600">
                    Buat akun untuk memesan layanan dan memantau perawatan
                    kucingmu.
                </p>

                <form
                    onSubmit={(e) => void handleSubmit(e)}
                    className="mt-5 flex flex-col gap-4"
                >
                    {errorMessage && (
                        <div
                            role="alert"
                            className="flex items-start gap-2 rounded-xl border border-red-300 bg-red-50 p-3 text-sm text-red-700"
                        >
                            <AlertCircle className="mt-0.5 size-4 shrink-0" />
                            <span>{errorMessage}</span>
                        </div>
                    )}

                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                        <div className="flex flex-col gap-1">
                            <label
                                htmlFor="reg-name"
                                className="text-sm font-bold text-primary-900"
                            >
                                Nama Lengkap
                            </label>
                            <input
                                id="reg-name"
                                type="text"
                                required
                                autoComplete="name"
                                value={name}
                                onChange={(e) => setName(e.target.value)}
                                placeholder="Nadia Putri…"
                                className="rounded-xl border border-grey-300 px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-400"
                            />
                            {fieldErrors.name && (
                                <p className="text-xs text-red-700">
                                    {fieldErrors.name[0]}
                                </p>
                            )}
                        </div>

                        <div className="flex flex-col gap-1">
                            <label
                                htmlFor="reg-phone"
                                className="text-sm font-bold text-primary-900"
                            >
                                Nomor WhatsApp
                            </label>
                            <input
                                id="reg-phone"
                                type="tel"
                                inputMode="tel"
                                required
                                autoComplete="tel"
                                value={phone}
                                onChange={(e) => setPhone(e.target.value)}
                                placeholder="081234567890…"
                                className="tabular-nums rounded-xl border border-grey-300 px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-400"
                            />
                            {fieldErrors.phone && (
                                <p className="text-xs text-red-700">
                                    {fieldErrors.phone[0]}
                                </p>
                            )}
                        </div>
                    </div>

                    <div className="flex flex-col gap-1">
                        <label
                            htmlFor="reg-email"
                            className="text-sm font-bold text-primary-900"
                        >
                            Email
                        </label>
                        <input
                            id="reg-email"
                            type="email"
                            required
                            autoComplete="email"
                            spellCheck={false}
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            placeholder="nadia@email.com…"
                            className="rounded-xl border border-grey-300 px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-400"
                        />
                        {fieldErrors.email && (
                            <p className="text-xs text-red-700">
                                {fieldErrors.email[0]}
                            </p>
                        )}
                    </div>

                    <div className="flex flex-col gap-1">
                        <label
                            htmlFor="reg-address"
                            className="text-sm font-bold text-primary-900"
                        >
                            Alamat Lengkap
                        </label>
                        <textarea
                            id="reg-address"
                            rows={2}
                            required
                            autoComplete="street-address"
                            value={address}
                            onChange={(e) => setAddress(e.target.value)}
                            placeholder="Jl. Soekarno Hatta No. 15, Malang…"
                            className="rounded-xl border border-grey-300 px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-400"
                        />
                        {fieldErrors.address && (
                            <p className="text-xs text-red-700">
                                {fieldErrors.address[0]}
                            </p>
                        )}
                    </div>

                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                        <div className="flex flex-col gap-1">
                            <label
                                htmlFor="reg-pass"
                                className="text-sm font-bold text-primary-900"
                            >
                                Kata Sandi
                            </label>
                            <input
                                id="reg-pass"
                                type="password"
                                required
                                autoComplete="new-password"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                placeholder="Min. 6 karakter…"
                                className="rounded-xl border border-grey-300 px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-400"
                            />
                            {fieldErrors.password && (
                                <p className="text-xs text-red-700">
                                    {fieldErrors.password[0]}
                                </p>
                            )}
                        </div>

                        <div className="flex flex-col gap-1">
                            <label
                                htmlFor="reg-pass-confirm"
                                className="text-sm font-bold text-primary-900"
                            >
                                Konfirmasi Sandi
                            </label>
                            <input
                                id="reg-pass-confirm"
                                type="password"
                                required
                                autoComplete="new-password"
                                value={passwordConfirmation}
                                onChange={(e) =>
                                    setPasswordConfirmation(e.target.value)
                                }
                                placeholder="Ulangi kata sandi…"
                                className="rounded-xl border border-grey-300 px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-400"
                            />
                        </div>
                    </div>

                    <SwitchField
                        label="Aktifkan pengingat jadwal H-1"
                        checked={notifyH1}
                        onCheckedChange={setNotifyH1}
                    />

                    <Button
                        type="submit"
                        size="medium"
                        variantStyle="filled"
                        disabled={submitting}
                        aria-disabled={submitting}
                        className="w-full"
                    >
                        {submitting
                            ? "Mendaftarkan akun…"
                            : "Daftar Pelanggan"}
                    </Button>
                </form>

                <p className="mt-4 border-t border-grey-200 pt-4 text-center font-nunito text-sm text-grey-600">
                    Sudah punya akun?{" "}
                    <Link
                        to="/login"
                        className="font-bold text-primary-700 hover:underline"
                    >
                        Masuk di sini
                    </Link>
                </p>
            </section>
            <Link
                to="/"
                className="font-nunito text-sm font-bold text-primary-700 hover:underline"
            >
                Kembali ke Beranda
            </Link>
        </main>
    );
};

export default RegisterPage;
