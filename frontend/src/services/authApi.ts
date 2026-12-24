/* ==========================================================================
   IMPORTS & UTILITIES
   ========================================================================== */
import { ApiError, apiRequest } from "./api";
import type { ApiResponse, AuthUser } from "./types";

/* ==========================================================================
   CONSTANTS & TYPES
   ========================================================================== */
const API_BASE_URL =
    import.meta.env.VITE_API_BASE_URL || "http://127.0.0.1:8000/api/v1";

/** Storage key for the active JWT access token. */
export const AUTH_TOKEN_STORAGE_KEY = "dr_meow_admin_jwt";

/** Storage key for the serialized authenticated user metadata. */
export const AUTH_USER_STORAGE_KEY = "dr_meow_auth_user";

/**
 * Response shape returned by `POST /api/login` and `POST /api/register`.
 */
export interface LoginResponse {
    /** Whether authentication succeeded. */
    success: boolean;
    /** Server status message. */
    message: string;
    /** Issued JWT bearer token. */
    access_token: string;
    /** Token scheme ("bearer"). */
    token_type: string;
    /** Token lifetime in seconds. */
    expires_in: number;
    /** Authenticated user metadata including RBAC role and branch scope. */
    user: AuthUser;
}

/**
 * Payload for registering a new customer account via `POST /api/register`.
 */
export interface RegisterInput {
    /** Full name of the customer. */
    name: string;
    /** Active WhatsApp phone number. */
    phone: string;
    /** Account email address. */
    email: string;
    /** Full address for pickup/house-call services. */
    address: string;
    /** Account password (min 6 characters). */
    password: string;
    /** Password confirmation matching `password`. */
    password_confirmation: string;
    /** Opt-in flag for H-1 schedule reminders. */
    preference_notification: boolean;
}

/* ==========================================================================
   SESSION STORAGE HELPERS
   ========================================================================== */
/**
 * Persist JWT token and user metadata in sessionStorage.
 */
export function saveAuthSession(token: string, user: AuthUser): void {
    sessionStorage.setItem(AUTH_TOKEN_STORAGE_KEY, token);
    sessionStorage.setItem(AUTH_USER_STORAGE_KEY, JSON.stringify(user));
}

/**
 * Clear JWT token and user metadata from sessionStorage.
 */
export function clearAuthSession(): void {
    sessionStorage.removeItem(AUTH_TOKEN_STORAGE_KEY);
    sessionStorage.removeItem(AUTH_USER_STORAGE_KEY);
}

/**
 * Read active JWT token from sessionStorage.
 */
export function getStoredToken(): string {
    return sessionStorage.getItem(AUTH_TOKEN_STORAGE_KEY) ?? "";
}

/**
 * Read stored authenticated user metadata from sessionStorage.
 */
export function getStoredUser(): AuthUser | null {
    try {
        const raw = sessionStorage.getItem(AUTH_USER_STORAGE_KEY);
        if (!raw) {
            return null;
        }
        return JSON.parse(raw) as AuthUser;
    } catch {
        return null;
    }
}

/* ==========================================================================
   AUTH API CALLS
   ========================================================================== */
async function postAuthEndpoint(
    path: "login" | "register",
    payload: object,
    fallbackError: string,
): Promise<LoginResponse> {
    const url = `${API_BASE_URL.replace(/\/v1\/?$/, "")}/${path}`;

    const response = await fetch(url, {
        method: "POST",
        headers: {
            Accept: "application/json",
            "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
    });

    const result = (await response.json()) as Partial<LoginResponse> &
        Partial<ApiResponse<null>>;

    if (!response.ok || !result.success || !result.access_token || !result.user) {
        throw new ApiError(
            result.message || `${fallbackError} (HTTP ${response.status})`,
            response.status,
            result.errors ?? [],
        );
    }

    return result as LoginResponse;
}

/**
 * Authenticate a user account and retrieve a JWT bearer token with role metadata.
 */
export function loginAdmin(
    email: string,
    password: string,
): Promise<LoginResponse> {
    return postAuthEndpoint("login", { email, password }, "Login gagal");
}

/**
 * Register a new customer account and receive a JWT bearer token.
 */
export function registerCustomer(data: RegisterInput): Promise<LoginResponse> {
    return postAuthEndpoint("register", data, "Registrasi gagal");
}

/**
 * Invalidate the active JWT session on the backend.
 */
export function logoutSession(token: string): Promise<ApiResponse<null>> {
    return apiRequest<null>("/logout", {
        method: "POST",
        headers: {
            Authorization: `Bearer ${token}`,
        },
    });
}
