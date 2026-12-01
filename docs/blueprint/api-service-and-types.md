# Blueprint: API Service & Type Contracts (`resources/js/services/`)

> **Aturan Kunci:** Pure TypeScript tanpa React/JSX. Seluruh tipe DTO diletakkan di `types.ts` (zero `any`), seluruh request HTTP melewati `apiRequest<T>` di `api.ts`, dan endpoint terproteksi JWT menerima token via header `Authorization: Bearer <token>` tanpa mencetak token ke log.

### 1. Kontrak DTO (`resources/js/services/types.ts`)

```ts
/**
 * Standard API envelope returned by Laravel backend endpoints.
 */
export interface ApiResponse<T> {
    success: boolean;
    message: string;
    data: T;
    errors: string[] | Record<string, string[] | string>;
}

/**
 * Login response returned by POST /api/login.
 */
export interface AuthTokenResponse {
    success: boolean;
    message: string;
    access_token: string;
    token_type: "bearer";
    expires_in: number;
}

/**
 * Normalized entity record returned by the API.
 */
export interface BackendEntity {
    id: string;
    title: string;
    is_active: boolean;
}

/**
 * Request payload for creating or updating an entity.
 */
export interface EntityInput {
    title: string;
    is_active?: boolean;
}
```

### 2. Service Module (`resources/js/services/entityApi.ts`)

```ts
import { apiRequest } from "./api";
import type { ApiResponse, BackendEntity, EntityInput } from "./types";

/**
 * Fetch entity list with optional AbortSignal cancellation.
 */
export const getEntities = (
    activeOnly: boolean = true,
    signal?: AbortSignal,
    token?: string
): Promise<ApiResponse<BackendEntity[]>> => {
    const query = activeOnly ? "?active=true" : "";
    return apiRequest<BackendEntity[]>(`/entities${query}`, {
        signal,
        headers: token ? { Authorization: `Bearer ${token}` } : undefined
    });
};

/**
 * Create a new entity record on a JWT-protected endpoint.
 */
export const createEntity = (
    payload: EntityInput,
    token: string
): Promise<ApiResponse<BackendEntity>> => {
    return apiRequest<BackendEntity>("/entities", {
        method: "POST",
        headers: {
            Authorization: `Bearer ${token}`
        },
        body: JSON.stringify(payload)
    });
};
```
