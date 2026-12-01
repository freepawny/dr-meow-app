# Blueprint: Custom Hook (`resources/js/features/<domain>/hooks/`)

> **Aturan Kunci:** Mengelola state asinkron, loading, error ramah pengguna, pembatalan `AbortController` / guard `isMounted` saat unmount, serta proteksi *anti-double-submit*.

```ts
/* ==========================================================================
   IMPORTS & UTILITIES
   ========================================================================== */
import { useCallback, useEffect, useState } from "react";
import { getEntities } from "@/services/entityApi";
import type { BackendEntity } from "@/services/types";

/* ==========================================================================
   TYPES & INTERFACES
   ========================================================================== */
/** Input options for useEntityWorkflow hook. */
export interface UseEntityWorkflowOptions {
    /** Whether to request only active entities. */
    activeOnly?: boolean;
}

/** Return contract exposed by useEntityWorkflow. */
export interface UseEntityWorkflowResult {
    items: BackendEntity[];
    isLoading: boolean;
    errorMessage: string | null;
    reload: () => void;
}

/* ==========================================================================
   HOOK IMPLEMENTATION
   ========================================================================== */
/**
 * Loads entity records asynchronously with safe cleanup on component unmount.
 */
export function useEntityWorkflow({
    activeOnly = true
}: UseEntityWorkflowOptions = {}): UseEntityWorkflowResult {
    const [items, setItems] = useState<BackendEntity[]>([]);
    const [isLoading, setIsLoading] = useState<boolean>(true);
    const [errorMessage, setErrorMessage] = useState<string | null>(null);
    const [tick, setTick] = useState<number>(0);

    const reload = useCallback(() => {
        setTick((prev) => prev + 1);
    }, []);

    useEffect(() => {
        let isMounted = true;
        const controller = new AbortController();

        const fetchItems = async () => {
            setIsLoading(true);
            setErrorMessage(null);

            try {
                const response = await getEntities(activeOnly, controller.signal);
                if (!isMounted) {
                    return;
                }
                setItems(response.data);
            } catch (err: unknown) {
                if (!isMounted) {
                    return;
                }
                if (err instanceof DOMException && err.name === "AbortError") {
                    return;
                }
                setErrorMessage(
                    err instanceof Error
                        ? err.message
                        : "Gagal memuat data dari server."
                );
            } finally {
                if (isMounted) {
                    setIsLoading(false);
                }
            }
        };

        void fetchItems();

        return () => {
            isMounted = false;
            controller.abort();
        };
    }, [activeOnly, tick]);

    return { items, isLoading, errorMessage, reload };
}
```
