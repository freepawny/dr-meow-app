/* ==========================================================================
   IMPORTS & UTILITIES
   ========================================================================== */
import React, { useId, useState } from "react";
import { AlertCircle } from "lucide-react";
import Button from "@/components/Button";
import { loginAdmin } from "@/services/authApi";
import type { AuthUser } from "@/services/types";

/* ==========================================================================
   TYPES & INTERFACES
   ========================================================================== */
export interface LoginFormProps {
    /** Heading title displayed at the top of the login card. */
    title?: string;
    /** Supporting subtitle below the heading. */
    subtitle?: string;
    /** Label text for the submit button. */
    submitLabel?: string;
    /** Callback receiving the JWT access token and user metadata after a successful login. */
    onLoginSuccess: (accessToken: string, user: AuthUser) => void;
}

/* ==========================================================================
   MAIN COMPONENT
   ========================================================================== */
/**
 * Reusable JWT authentication form for protected Dr. Meow pages.
 */
export const LoginForm: React.FC<LoginFormProps> = ({
    title = "Masuk — DR. MEOWW",
    subtitle = "Masuk dengan akun terdaftar untuk mengakses area terproteksi.",
    submitLabel = "Masuk",
    onLoginSuccess,
}) => {
    const emailId = useId();
    const passwordId = useId();

    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const handleSubmit = async (
        e: React.FormEvent<HTMLFormElement>,
    ): Promise<void> => {
        e.preventDefault();
        setLoading(true);
        setError(null);

        try {
            const res = await loginAdmin(email.trim(), password);
            setPassword("");
            onLoginSuccess(res.access_token, res.user);
        } catch (err: unknown) {
            setError(
                err instanceof Error ? err.message : "Gagal melakukan login.",
            );
        } finally {
            setLoading(false);
        }
    };

    return (
        <section
            aria-label={title}
            className="w-full max-w-md rounded-xl border border-grey-200 bg-surface-white p-6 shadow-sm"
        >
            <h1 className="font-quicksand text-2xl font-bold text-primary-700">
                {title}
            </h1>
            <p className="mt-1 font-nunito text-sm text-grey-500">{subtitle}</p>

            <form
                onSubmit={(e) => void handleSubmit(e)}
                className="mt-5 flex flex-col gap-4"
            >
                {error && (
                    <div
                        role="alert"
                        className="flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700"
                    >
                        <AlertCircle className="mt-0.5 size-4 shrink-0" />
                        <span>{error}</span>
                    </div>
                )}

                <div className="flex flex-col gap-1">
                    <label
                        htmlFor={emailId}
                        className="text-sm font-bold text-primary-700"
                    >
                        Email
                    </label>
                    <input
                        id={emailId}
                        type="email"
                        required
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="admin@drmeow.test"
                        className="rounded-lg border border-grey-300 px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-400"
                    />
                </div>

                <div className="flex flex-col gap-1">
                    <label
                        htmlFor={passwordId}
                        className="text-sm font-bold text-primary-700"
                    >
                        Password
                    </label>
                    <input
                        id={passwordId}
                        type="password"
                        required
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder="••••••••"
                        className="rounded-lg border border-grey-300 px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-400"
                    />
                </div>

                <Button
                    type="submit"
                    size="medium"
                    variantStyle="filled"
                    disabled={loading}
                    aria-disabled={loading}
                    className="w-full"
                >
                    {loading ? "Memverifikasi..." : submitLabel}
                </Button>
            </form>
        </section>
    );
};

export default LoginForm;
