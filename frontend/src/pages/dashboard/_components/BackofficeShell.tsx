/* ==========================================================================
   IMPORTS & UTILITIES
   ========================================================================== */
import React, { useEffect } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import {
    ClipboardList,
    Home,
    Layers,
    LogOut,
    Users,
} from "lucide-react";
import Button from "@/components/Button";
import { getStoredUser } from "@/services/authApi";

/* ==========================================================================
   TYPES & INTERFACES
   ========================================================================== */
export interface BackofficeShellProps {
    /** Page heading title rendered in the shell header. */
    title: string;
    /** Supporting subtitle below the page heading. */
    subtitle: string;
    /** Optional action buttons rendered on the right side of the page header. */
    actions?: React.ReactNode;
    /** Callback invoked when the user clicks Keluar. */
    onLogout: () => Promise<void> | void;
    /** Main page body content. */
    children: React.ReactNode;
}

interface NavEntry {
    to: string;
    label: string;
    icon: React.ReactNode;
}

/* ==========================================================================
   MAIN COMPONENT
   ========================================================================== */
/**
 * Shared responsive backoffice shell with unified navigation across Admin MVP pages.
 */
export const BackofficeShell: React.FC<BackofficeShellProps> = ({
    title,
    subtitle,
    actions,
    onLogout,
    children,
}) => {
    const location = useLocation();
    const navigate = useNavigate();
    const activeUser = getStoredUser();

    useEffect(() => {
        if (activeUser?.role === "customer") {
            navigate("/portal", { replace: true });
        }
    }, [activeUser?.role, navigate]);

    if (activeUser?.role === "customer") {
        return null;
    }

    const navItems: NavEntry[] = [
        {
            to: "/dashboard",
            label: "Antrean & Kasir",
            icon: <ClipboardList className="size-4" />,
        },
        {
            to: "/dashboard/services",
            label: "Layanan & Gambar",
            icon: <Layers className="size-4" />,
        },
        {
            to: "/dashboard/customers",
            label: "Pelanggan & Kucing",
            icon: <Users className="size-4" />,
        },
    ];

    return (
        <div className="min-h-screen overflow-x-clip bg-surface-grey">
            <header className="sticky top-0 z-30 border-b border-grey-200 bg-surface-white">
                <div className="mx-auto flex max-w-[1200px] flex-wrap items-center justify-between gap-3 px-4 py-3">
                    <div className="flex items-center gap-3">
                        <Link
                            to="/"
                            className="font-quicksand text-lg font-bold text-primary-900 no-underline"
                        >
                            DR.&nbsp;MEOWW
                        </Link>
                        {activeUser && (
                            <span className="rounded-full border border-primary-200 bg-primary-50 px-2.5 py-0.5 font-nunito text-xs font-bold text-primary-800">
                                {activeUser.name} ({activeUser.role})
                            </span>
                        )}
                    </div>

                    <nav
                        aria-label="Navigasi Backoffice"
                        className="flex flex-wrap items-center gap-2"
                    >
                        {navItems.map((item) => {
                            const isActive = location.pathname === item.to;
                            return (
                                <Link
                                    key={item.to}
                                    to={item.to}
                                    className={`inline-flex min-h-[40px] items-center gap-2 rounded-full border px-3.5 py-1.5 font-nunito text-sm font-bold transition-colors ${
                                        isActive
                                            ? "border-primary-900 bg-primary-900 text-white"
                                            : "border-grey-200 bg-surface-white text-primary-900 hover:bg-primary-50"
                                    }`}
                                >
                                    {item.icon}
                                    <span>{item.label}</span>
                                </Link>
                            );
                        })}
                        <Link
                            to="/"
                            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-full border border-grey-200 bg-surface-white px-3 py-1.5 font-nunito text-sm font-semibold text-grey-700 hover:bg-grey-50"
                        >
                            <Home className="size-4" />
                            <span>Publik</span>
                        </Link>
                        <Button
                            type="button"
                            size="small"
                            variantStyle="outline"
                            onClick={() => void onLogout()}
                            leftIcon={<LogOut className="size-4" />}
                        >
                            Keluar
                        </Button>
                    </nav>
                </div>
            </header>

            <main className="mx-auto flex w-full max-w-[1200px] flex-col gap-6 px-4 py-8">
                <div className="flex flex-wrap items-center justify-between gap-4">
                    <div>
                        <h1 className="font-quicksand text-2xl font-bold text-primary-900">
                            {title}
                        </h1>
                        <p className="font-nunito text-sm text-grey-600">
                            {subtitle}
                        </p>
                    </div>
                    {actions && (
                        <div className="flex flex-wrap items-center gap-2">
                            {actions}
                        </div>
                    )}
                </div>

                {children}
            </main>
        </div>
    );
};

export default BackofficeShell;
