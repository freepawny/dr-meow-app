import type { ApiResponse } from "./types";

const API_BASE_URL =
    import.meta.env.VITE_API_BASE_URL || "http://127.0.0.1:8000/api/v1";

/**
 * Structured API error preserving HTTP status and Laravel 422 validation errors.
 */
export class ApiError extends Error {
    public readonly status: number;
    public readonly errors: ApiResponse<unknown>["errors"];

    constructor(
        message: string,
        status: number,
        errors: ApiResponse<unknown>["errors"] = [],
    ) {
        super(message);
        this.name = "ApiError";
        this.status = status;
        this.errors = errors;
    }
}

/**
 * Universal fetch wrapper for Dr. Meow backend API.
 * Automatically skips `Content-Type: application/json` when body is `FormData`
 * so the browser can attach `multipart/form-data; boundary=...`.
 *
 * @param endpoint - Relative endpoint path (e.g. "/services" or "/health").
 * @param options - Standard RequestInit options.
 * @returns Promise resolving to the standard ApiResponse.
 */
export async function apiRequest<T>(
    endpoint: string,
    options: RequestInit = {},
): Promise<ApiResponse<T>> {
    const url = `${API_BASE_URL.replace(/\/+$/, "")}/${endpoint.replace(/^\/+/, "")}`;
    const isFormData = options.body instanceof FormData;

    try {
        const response = await fetch(url, {
            ...options,
            headers: {
                Accept: "application/json",
                ...(options.body && !isFormData
                    ? { "Content-Type": "application/json" }
                    : {}),
                ...options.headers,
            },
        });

        const result: ApiResponse<T> = await response.json();

        if (!response.ok || !result.success) {
            const errorMsg =
                result.message || `Request failed with HTTP ${response.status}`;
            throw new ApiError(errorMsg, response.status, result.errors ?? []);
        }

        return result;
    } catch (err: unknown) {
        if (err instanceof Error) {
            throw err;
        }
        throw new Error(
            "Terjadi kesalahan jaringan atau server tidak merespons.",
            { cause: err },
        );
    }
}

