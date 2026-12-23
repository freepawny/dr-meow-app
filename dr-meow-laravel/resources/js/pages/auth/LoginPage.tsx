/* ==========================================================================
   IMPORTS & UTILITIES
   ========================================================================== */
import React, { useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import LoginForm from "@/features/auth/LoginForm";
import {
    getStoredToken,
    getStoredUser,
    saveAuthSession,
} from "@/services/authApi";
import type { AuthUser, UserRole } from "@/services/types";

/* ==========================================================================
   HELPERS
   ========================================================================== */
const resolveHomeRouteByRole = (role?: UserRole): string => {
    if (role === "admin" || role === "owner") {
        return "/dashboard";
    }
    return "/portal";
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
        const existingToken = getStoredToken();
        if (existingToken) {
            const storedUser = getStoredUser();
            navigate(resolveHomeRouteByRole(storedUser?.role), {
                replace: true,
            });
        }
    }, [navigate]);

    const handleLoginSuccess = (accessToken: string, user: AuthUser): void => {
        saveAuthSession(accessToken, user);
        navigate(resolveHomeRouteByRole(user.role), { replace: true });
    };

    return (
        <main className="flex min-h-screen flex-col items-center justify-center gap-4 bg-yellow-50 px-4 py-12">
            <LoginForm
                title="Masuk — DR. MEOWW"
                subtitle="Masuk dengan akun terdaftar untuk mengakses portal atau backoffice."
                submitLabel="Masuk"
                onLoginSuccess={handleLoginSuccess}
            />
            <div className="flex flex-wrap items-center justify-center gap-4 font-nunito text-sm">
                <span className="text-grey-600">
                    Belum punya akun?{" "}
                    <Link
                        to="/register"
                        className="font-bold text-primary-700 hover:underline"
                    >
                        Daftar Pelanggan
                    </Link>
                </span>
                <Link
                    to="/"
                    className="font-bold text-primary-700 hover:underline"
                >
                    Kembali ke Beranda
                </Link>
            </div>
        </main>
    );
};

export default LoginPage;
