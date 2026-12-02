import { ApiError } from "./api";
import type { ApiResponse } from "./types";

const API_BASE_URL =
    import.meta.env.VITE_API_BASE_URL || "http://127.0.0.1:8000/api/v1";

/**
 * Response shape returned by `POST /api/login`.
 */
export interface LoginResponse {
    success: boolean;
    message: string;
    access_token: string;
    token_type: string;
    expires_in: number;
}

/**
 * Authenticate an admin user and retrieve a JWT bearer token.
 *
 * @param email - Admin account email.
 * @param password - Admin account password.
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

    if (!response.ok || !result.success || !result.access_token) {
        throw new ApiError(
            result.message || `Login gagal (HTTP ${response.status})`,
            response.status,
            result.errors ?? [],
        );
    }

    return result as LoginResponse;
}
