/* ==========================================================================
   IMPORTS & UTILITIES
   ========================================================================== */
import { apiRequest } from "./api";
import type {
    ApiResponse,
    BackendCat,
    BackendCustomer,
    BackendReservation,
    CatInput,
    CustomerInput,
    ReservationInput,
} from "./types";

const buildAuthHeaders = (token?: string): HeadersInit | undefined => {
    return token ? { Authorization: `Bearer ${token}` } : undefined;
};

/* ==========================================================================
   CUSTOMER ENDPOINTS
   ========================================================================== */
/**
 * Retrieve all registered customers from the backend.
 */
export const getCustomers = (
    token?: string,
): Promise<ApiResponse<BackendCustomer[]>> => {
    return apiRequest<BackendCustomer[]>("/customers", {
        headers: buildAuthHeaders(token),
    });
};

/**
 * Create a new customer record in the backend.
 */
export const createCustomer = (
    data: CustomerInput,
    token?: string,
): Promise<ApiResponse<BackendCustomer>> => {
    return apiRequest<BackendCustomer>("/customers", {
        method: "POST",
        headers: buildAuthHeaders(token),
        body: JSON.stringify(data),
    });
};

/**
 * Update an existing customer record in the backend.
 */
export const updateCustomer = (
    customerId: string,
    data: CustomerInput,
    token?: string,
): Promise<ApiResponse<BackendCustomer>> => {
    return apiRequest<BackendCustomer>(
        `/customers/${encodeURIComponent(customerId)}`,
        {
            method: "PUT",
            headers: buildAuthHeaders(token),
            body: JSON.stringify(data),
        },
    );
};

/**
 * Delete a customer record by ID.
 */
export const deleteCustomer = (
    customerId: string,
    token?: string,
): Promise<ApiResponse<null>> => {
    return apiRequest<null>(`/customers/${encodeURIComponent(customerId)}`, {
        method: "DELETE",
        headers: buildAuthHeaders(token),
    });
};

/**
 * Retrieve all cats belonging to a specific customer.
 */
export const getCustomerCats = (
    customerId: string,
    token?: string,
): Promise<ApiResponse<BackendCat[]>> => {
    return apiRequest<BackendCat[]>(
        `/customers/${encodeURIComponent(customerId)}/cats`,
        {
            headers: buildAuthHeaders(token),
        },
    );
};

/**
 * Retrieve all reservations belonging to a specific customer.
 */
export const getCustomerReservations = (
    customerId: string,
    token?: string,
): Promise<ApiResponse<BackendReservation[]>> => {
    return apiRequest<BackendReservation[]>(
        `/customers/${encodeURIComponent(customerId)}/reservations`,
        {
            headers: buildAuthHeaders(token),
        },
    );
};

/* ==========================================================================
   CAT ENDPOINTS
   ========================================================================== */
/**
 * Retrieve all cat records from the backend.
 */
export const getCats = (token?: string): Promise<ApiResponse<BackendCat[]>> => {
    return apiRequest<BackendCat[]>("/cats", {
        headers: buildAuthHeaders(token),
    });
};

/**
 * Create a new cat record linked to an existing customer.
 */
export const createCat = (
    data: CatInput,
    token?: string,
): Promise<ApiResponse<BackendCat>> => {
    return apiRequest<BackendCat>("/cats", {
        method: "POST",
        headers: buildAuthHeaders(token),
        body: JSON.stringify(data),
    });
};

/**
 * Update an existing cat record.
 */
export const updateCat = (
    catId: string,
    data: CatInput,
    token?: string,
): Promise<ApiResponse<BackendCat>> => {
    return apiRequest<BackendCat>(`/cats/${encodeURIComponent(catId)}`, {
        method: "PUT",
        headers: buildAuthHeaders(token),
        body: JSON.stringify(data),
    });
};

/**
 * Delete a cat record by ID.
 */
export const deleteCat = (
    catId: string,
    token?: string,
): Promise<ApiResponse<null>> => {
    return apiRequest<null>(`/cats/${encodeURIComponent(catId)}`, {
        method: "DELETE",
        headers: buildAuthHeaders(token),
    });
};

/* ==========================================================================
   RESERVATION ENDPOINTS
   ========================================================================== */
/**
 * Retrieve all reservations for the authenticated admin/owner dashboard.
 */
export const getReservations = (
    token?: string,
): Promise<ApiResponse<BackendReservation[]>> => {
    return apiRequest<BackendReservation[]>("/reservations", {
        headers: buildAuthHeaders(token),
    });
};

/**
 * Create a new reservation record in the backend.
 */
export const createReservation = (
    data: ReservationInput,
    token?: string,
): Promise<ApiResponse<BackendReservation>> => {
    return apiRequest<BackendReservation>("/reservations", {
        method: "POST",
        headers: buildAuthHeaders(token),
        body: JSON.stringify(data),
    });
};

/**
 * Update an existing reservation's status, schedule, or payment clearance.
 */
export const updateReservation = (
    reservationId: string,
    data: Partial<Omit<ReservationInput, "reservation_id" | "customer_id" | "cat_id">>,
    token?: string,
): Promise<ApiResponse<BackendReservation>> => {
    return apiRequest<BackendReservation>(
        `/reservations/${encodeURIComponent(reservationId)}`,
        {
            method: "PUT",
            headers: buildAuthHeaders(token),
            body: JSON.stringify(data),
        },
    );
};

/**
 * Delete a reservation record by ID.
 */
export const deleteReservation = (
    reservationId: string,
    token?: string,
): Promise<ApiResponse<null>> => {
    return apiRequest<null>(
        `/reservations/${encodeURIComponent(reservationId)}`,
        {
            method: "DELETE",
            headers: buildAuthHeaders(token),
        },
    );
};
