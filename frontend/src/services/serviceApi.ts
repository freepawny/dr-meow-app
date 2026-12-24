import { apiRequest } from "./api";
import type {
    ApiResponse,
    BackendBranch,
    BackendService,
    ServiceInput,
} from "./types";

/**
 * Build optional Authorization header for JWT-protected endpoints.
 */
const buildAuthHeaders = (token?: string): HeadersInit | undefined => {
    return token ? { Authorization: `Bearer ${token}` } : undefined;
};

/**
 * Convert a ServiceInput payload into FormData for multipart/form-data requests.
 */
const toServiceFormData = (data: ServiceInput): FormData => {
    const formData = new FormData();

    Object.entries(data).forEach(([key, value]) => {
        if (value === undefined || value === null) {
            return;
        }

        if (value instanceof File) {
            formData.append(key, value);
        } else if (typeof value === "boolean") {
            formData.append(key, value ? "1" : "0");
        } else if (Array.isArray(value)) {
            value.forEach((item, index) => {
                formData.append(`${key}[${index}]`, String(item));
            });
        } else if (typeof value === "object") {
            Object.entries(value).forEach(([nestedKey, nestedVal]) => {
                formData.append(`${key}[${nestedKey}]`, String(nestedVal));
            });
        } else {
            formData.append(key, String(value));
        }
    });

    return formData;
};

/**
 * Fetch active grooming services from the public catalog endpoint (no token required).
 */
export const getPublicServices = (): Promise<ApiResponse<BackendService[]>> => {
    return apiRequest<BackendService[]>("/public/services");
};

/**
 * Fetch active branch profiles from the public catalog endpoint (no token required).
 */
export const getPublicBranches = (): Promise<ApiResponse<BackendBranch[]>> => {
    return apiRequest<BackendBranch[]>("/public/branches");
};

/**
 * Fetch all grooming services from the backend.
 *
 * @param activeOnly - If true, retrieves only services with active status.
 */
export const getServices = (
    activeOnly: boolean = true,
    token?: string,
): Promise<ApiResponse<BackendService[]>> => {
    const query = activeOnly ? "?active=true" : "";
    return apiRequest<BackendService[]>(`/services${query}`, {
        headers: buildAuthHeaders(token),
    });
};

/**
 * Fetch a single grooming service by ID.
 *
 * @param id - Unique service ID (string slug).
 */
export const getServiceById = (
    id: string,
): Promise<ApiResponse<BackendService>> => {
    return apiRequest<BackendService>(`/services/${id}`);
};

/**
 * Create a new service in backend storage (supports multipart/form-data image upload).
 *
 * @param data - Service attributes or prebuilt FormData.
 * @param token - Optional JWT bearer token for protected endpoint.
 */
export const createService = (
    data: ServiceInput | FormData,
    token?: string,
): Promise<ApiResponse<BackendService>> => {
    const body =
        data instanceof FormData
            ? data
            : data.image instanceof File
              ? toServiceFormData(data)
              : JSON.stringify(data);

    return apiRequest<BackendService>("/services", {
        method: "POST",
        headers: buildAuthHeaders(token),
        body,
    });
};

/**
 * Update an existing service in backend storage.
 * Uses POST with `_method=PUT` when sending FormData so PHP/Laravel can parse uploaded files.
 *
 * @param id - Service ID to update.
 * @param data - Updated service attributes or prebuilt FormData.
 * @param token - Optional JWT bearer token for protected endpoint.
 */
export const updateService = (
    id: string,
    data: ServiceInput | FormData,
    token?: string,
): Promise<ApiResponse<BackendService>> => {
    const isMultipart = data instanceof FormData || data.image instanceof File;

    if (isMultipart) {
        const formData =
            data instanceof FormData ? data : toServiceFormData(data);
        if (!formData.has("_method")) {
            formData.append("_method", "PUT");
        }

        return apiRequest<BackendService>(`/services/${id}`, {
            method: "POST",
            headers: buildAuthHeaders(token),
            body: formData,
        });
    }

    return apiRequest<BackendService>(`/services/${id}`, {
        method: "PUT",
        headers: buildAuthHeaders(token),
        body: JSON.stringify(data),
    });
};

/**
 * Delete a service by ID.
 *
 * @param id - Service ID to delete.
 * @param token - Optional JWT bearer token for protected endpoint.
 */
export const deleteService = (
    id: string,
    token?: string,
): Promise<ApiResponse<null>> => {
    return apiRequest<null>(`/services/${id}`, {
        method: "DELETE",
        headers: buildAuthHeaders(token),
    });
};

/**
 * Check backend health status.
 */
export const getHealth = (): Promise<ApiResponse<{ status: string }>> => {
    return apiRequest<{ status: string }>("/health");
};
