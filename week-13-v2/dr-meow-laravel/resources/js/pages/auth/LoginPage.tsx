/* ==========================================================================
   IMPORTS & UTILITIES
   ========================================================================== */
import React, { useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import LoginForm from "@/features/auth/LoginForm";
import {
    AUTH_TOKEN_STORAGE_KEY,
    AUTH_USER_STORAGE_KEY,
} from "@/services/authApi";
import type { AuthUser, UserRole } from "@/services/types";

/* ==========================================================================
   HELPERS
   ========================================================================== */
const resolveHomeRouteByRole = (role?: UserRole): string => {
    if (role === "admin" || role === "owner") {
        return "/dashboard";
    }
    return "/dashboard/services";
};

const readStoredRole = (): UserRole | undefined => {
    try {
        const raw = sessionStorage.getItem(AUTH_USER_STORAGE_KEY);
        if (!raw) {
            return undefined;
        }
        const parsed = JSON.parse(raw) as Partial<AuthUser>;
        return parsed.role;
    } catch {
        return undefined;
    }
};

/* ==========================================================================
   MAIN COMPONENT
   ========================================================================== */
/**
 * Centralized login page (PUB-02) storing JWT credentials and redirecting by role.
 */
export const LoginPage: React.FC = () => {
    const navigate = useNavigate();

    useEffect(() => {
        const existingToken = sessionStorage.getItem(AUTH_TOKEN_STORAGE_KEY);
        if (existingToken) {
            navigate(resolveHomeRouteByRole(readStoredRole()), {
                replace: true,
            });
        }
    }, [navigate]);

    const handleLoginSuccess = (accessToken: string, user: AuthUser): void => {
        sessionStorage.setItem(AUTH_TOKEN_STORAGE_KEY, accessToken);
        sessionStorage.setItem(AUTH_USER_STORAGE_KEY, JSON.stringify(user));
        navigate(resolveHomeRouteByRole(user.role), { replace: true });
    };

    return (
        <main className="flex min-h-screen flex-col items-center justify-center gap-4 bg-surface-grey px-4 py-12">
            <LoginForm
                title="Masuk — DR. MEOWW"
                subtitle="Masuk dengan akun terdaftar untuk mengakses portal atau backoffice."
                submitLabel="Masuk"
                onLoginSuccess={handleLoginSuccess}
            />
            <Link
                to="/"
                className="font-nunito text-sm font-bold text-primary-600 hover:underline"
            >
                Kembali ke Beranda
            </Link>
        </main>
    );
};

export default LoginPage;
