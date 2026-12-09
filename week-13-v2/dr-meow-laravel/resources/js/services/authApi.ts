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
 * Response shape returned by `POST /api/login`.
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

/* ==========================================================================
   AUTH API CALLS
   ========================================================================== */
/**
 * Authenticate a user account and retrieve a JWT bearer token with role metadata.
 *
 * @param email - Account email address.
 * @param password - Account password.
 * @returns Promise resolving to the login response payload.
 */
export async function loginAdmin(
    email: string,
    password: string,
): Promise<LoginResponse> {
    const loginUrl = `${API_BASE_URL.replace(/\/v1\/?$/, "")}/login`;

    const response = await fetch(loginUrl, {
        method: "POST",
        headers: {
            Accept: "application/json",
            "Content-Type": "application/json",
        },
        body: JSON.stringify({ email, password }),
    });

    const result = (await response.json()) as Partial<LoginResponse> &
        Partial<ApiResponse<null>>;

    if (!response.ok || !result.success || !result.access_token || !result.user) {
        throw new ApiError(
            result.message || `Login gagal (HTTP ${response.status})`,
            response.status,
            result.errors ?? [],
        );
    }

    return result as LoginResponse;
}

/**
 * Invalidate the active JWT session on the backend.
 *
 * @param token - Active JWT bearer token.
 * @returns Promise resolving to the standard null API response.
 */
export function logoutSession(token: string): Promise<ApiResponse<null>> {
    return apiRequest<null>("/logout", {
        method: "POST",
        headers: {
            Authorization: `Bearer ${token}`,
        },
    });
}
