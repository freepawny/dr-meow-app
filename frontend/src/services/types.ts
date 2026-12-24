/* ==========================================================================
   API ENVELOPE
   ========================================================================== */
/**
 * Standard API envelope format returned by the backend.
 */
export interface ApiResponse<T> {
    /** Whether the request succeeded. */
    success: boolean;
    /** Server status or human-readable response message. */
    message: string;
    /** Returned payload data. */
    data: T;
    /** List of error messages or Laravel validation error map. */
    errors: string[] | Record<string, string | string[]>;
}

/* ==========================================================================
   AUTH & BRANCH ENTITY TYPES
   ========================================================================== */
/** Supported application user roles. */
export type UserRole = "customer" | "admin" | "owner" | "groomer" | "driver";

/**
 * Authenticated user metadata returned alongside the JWT token on login.
 */
export interface AuthUser {
    /** Unique user identifier. */
    id: number;
    /** Display name of the authenticated user. */
    name: string;
    /** Account email address. */
    email: string;
    /** Assigned RBAC role. */
    role: UserRole;
    /** Assigned branch ID for branch-scoped staff; null for customer and owner. */
    branch_id: string | null;
    /** Linked customer record ID when role is customer. */
    customer_id: string | null;
}

/**
 * Normalized Branch entity data model returned by the backend.
 */
export interface BackendBranch {
    /** Unique identifier for the branch. */
    branch_id: string;
    /** Human-readable branch name. */
    name: string;
    /** Short branch code. */
    code: string;
    /** Full street address. */
    address: string;
    /** Official branch WhatsApp number. */
    whatsapp_number: string;
    /** Daily opening hour (HH:mm). */
    open_time: string;
    /** Daily closing hour (HH:mm). */
    close_time: string;
    /** Maximum weekday grooming quota. */
    weekday_quota: number;
    /** Maximum weekend grooming quota. */
    weekend_quota: number;
    /** Weekly closed days for grooming and courier services. */
    closed_days_grooming: string[] | null;
    /** Active status flag. */
    is_active: boolean;
}

/* ==========================================================================
   SERVICE ENTITY TYPES
   ========================================================================== */
/**
 * Normalized Service entity data model returned by the backend.
 */
export interface BackendService {
    /** Unique identifier for the service. */
    id: string;
    /** Display name of the service. */
    name: string;
    /** Service category (grooming, hotel, clinic, styling). */
    category?: string;
    /** Highlight badge text for the service. */
    badge_label: string;
    /** Clinical service description. */
    description: string;
    /** Flag indicating whether the service is highlighted as popular. */
    is_popular: boolean;
    /** Default base price in IDR. */
    base_price: number;
    /** Optional service duration in minutes. */
    duration_minutes?: number | null;
    /** Optional weight-tiered pricing lookup map. */
    tier_prices?: Record<string, number>;
    /** Included clinical feature checklist. */
    features: string[];
    /** Active status flag. */
    is_active?: boolean;
    /** Relative storage path on disk `public` (e.g. "services/abc123.jpg"). */
    image?: string | null;
    /** Public URL for displaying the uploaded service image. */
    image_url?: string | null;
}

/**
 * Payload for creating or updating a service.
 */
export interface ServiceInput extends Omit<Partial<BackendService>, "image"> {
    /** Price field expected by backend ServiceRequest validation. */
    price?: number;
    /** Uploaded image file or existing image path. */
    image?: File | string | null;
}

/* ==========================================================================
   CUSTOMER ENTITY TYPES
   ========================================================================== */
/**
 * Normalized Customer entity data model returned by the backend.
 */
export interface BackendCustomer {
    /** Unique identifier for the customer record. */
    customer_id: string;
    /** Full name of the pet owner. */
    name: string;
    /** Customer phone/WhatsApp number. */
    phone_number: string;
    /** Preferred schedule timestamp in ISO format. */
    schedule: string;
    /** Home or delivery address. */
    address: string;
    /** Whether customer opted in for notification alerts. */
    preference_notification: boolean;
}

/**
 * Payload for creating or updating a customer record (matches CustomerRequest).
 */
export interface CustomerInput {
    /** Optional customer identifier override. */
    customer_id?: string;
    /** Full name of the pet owner. */
    name: string;
    /** Customer phone/WhatsApp number expected by CustomerRequest. */
    phone?: string;
    /** Legacy phone_number alias. */
    phone_number?: string;
    /** Optional customer email address. */
    email?: string | null;
    /** Preferred schedule timestamp in ISO format. */
    schedule?: string | null;
    /** Home or delivery address. */
    address?: string | null;
    /**
     * Whether customer opted in for notification alerts.
     * @defaultValue false
     */
    preference_notification?: boolean;
}

/* ==========================================================================
   CAT ENTITY TYPES
   ========================================================================== */
/**
 * Normalized Cat entity data model returned by the backend.
 */
export interface BackendCat {
    /** Unique identifier for the cat record. */
    cat_id: string;
    /** Foreign key linking to the customer record. */
    customer_id: string;
    /** Cat's name. */
    name: string;
    /** Body weight in kg. */
    weight: number;
    /** Cat breed or lineage. */
    breeds: string;
    /** Vital body temperature recorded during intake (°C). */
    vital_temperature: number | null;
    /** Temperament category descriptor. */
    tempramen: string;
    /** Clinical medical history and allergies. */
    medical_history: string;
    /** URL of the most recent profile picture asset. */
    last_picture: string | null;
}

/**
 * Payload for creating or updating a cat record linked to a customer (matches CatRequest).
 */
export interface CatInput {
    /** Optional cat identifier override. */
    cat_id?: string;
    /** Foreign key linking to the customer record. */
    customer_id: string;
    /** Cat's name. */
    name: string;
    /** Body weight in kg expected by CatRequest. */
    weight_kg?: number | null;
    /** Legacy weight alias. */
    weight?: number;
    /** Cat breed expected by CatRequest. */
    breed?: string | null;
    /** Legacy breeds alias. */
    breeds?: string;
    /** Optional cat age in years. */
    age_years?: number | null;
    /** Optional vital body temperature in °C. */
    vital_temperature?: number | null;
    /** Temperament category descriptor. */
    tempramen?: string | null;
    /** Clinical medical history or pre-existing conditions. */
    medical_history?: string | null;
    /** URL of recent picture documentation. */
    last_picture?: string | null;
}

/* ==========================================================================
   RESERVATION ENTITY TYPES
   ========================================================================== */
/**
 * Before-and-after photo documentation structure on a reservation.
 */
export interface ReservationBeforeAfter {
    /** Image URL taken prior to treatment. */
    before?: string | null;
    /** Image URL taken following treatment. */
    after?: string | null;
}

/**
 * Normalized Reservation entity data model matching App\Entities\Reservation.
 */
export interface BackendReservation {
    /** Unique reservation reference code. */
    reservation_id: string;
    /** Optional branch identifier assigned to the reservation. */
    branch_id?: string | null;
    /** Foreign key referencing the selected service. */
    service_id: string;
    /** Foreign key referencing the booked customer. */
    customer_id: string;
    /** Foreign key referencing the booked cat. */
    cat_id: string;
    /** Optional scheduled timestamp in ISO format. */
    scheduled_at?: string | null;
    /** Chosen service delivery method. */
    service_method: string;
    /** Current operational workflow status. */
    work_status: string;
    /** Whether an automated H-1 notification reminder was requested. */
    notification_h1: boolean;
    /** Final calculated total fee in IDR. */
    total_bill: number;
    /** Payment clearance status. */
    paymen_status: string;
    /** Before-and-after photo documentation metadata. */
    before_after: ReservationBeforeAfter | never[];
}

/**
 * Payload for creating a reservation record in the backend.
 */
export interface ReservationInput {
    /** Optional reservation identifier. */
    reservation_id?: string;
    /** Optional branch identifier assigned to the reservation. */
    branch_id?: string | null;
    /** Foreign key referencing the selected service. */
    service_id: string;
    /** Foreign key referencing the booked customer. */
    customer_id: string;
    /** Foreign key referencing the booked cat. */
    cat_id: string;
    /** Optional scheduled timestamp in ISO format. */
    scheduled_at?: string | null;
    /** Chosen service delivery method. */
    service_method: string;
    /**
     * Initial operational workflow status.
     * @defaultValue "Pending"
     */
    work_status?: string;
    /**
     * Whether to schedule an H-1 reminder.
     * @defaultValue true
     */
    notification_h1?: boolean;
    /** Total calculated fee in IDR. */
    total_bill?: number;
    /**
     * Initial payment clearance status.
     * @defaultValue "Unpaid"
     */
    paymen_status?: string;
    /** Before-and-after photo documentation metadata. */
    before_after?: ReservationBeforeAfter;
}
