# Blueprint: Page & Feature Orchestrator (`resources/js/pages/` & `resources/js/features/`)

> **Aturan Kunci:** Fokus pada komposisi section dan state alur fitur (~≤200–250 baris). Dilarang memanggil `fetch()` langsung atau menaruh rumus bisnis/validasi kompleks inline; delegasikan ke custom hook (`hooks/`) dan service (`services/`).

```tsx
/* ==========================================================================
   IMPORTS & UTILITIES
   ========================================================================== */
import type { FC } from "react";
import Button from "@/components/Button";
import type { BackendEntity } from "@/services/types";
import { useEntityWorkflow } from "./hooks/useEntityWorkflow";

/* ==========================================================================
   TYPES & INTERFACES
   ========================================================================== */
/**
 * Props for the EntityFeaturePanel orchestrator component.
 */
export interface EntityFeaturePanelProps {
    /** Filter status applied to the entity list. */
    activeOnly?: boolean;
    /** Callback invoked after an entity is selected. */
    onSelect?: (entity: BackendEntity) => void;
}

/* ==========================================================================
   MAIN COMPONENT
   ========================================================================== */
/**
 * Feature panel orchestrating entity listing, loading/error states, and retry actions.
 */
export const EntityFeaturePanel: FC<EntityFeaturePanelProps> = ({
    activeOnly = true,
    onSelect
}) => {
    const { items, isLoading, errorMessage, reload } = useEntityWorkflow({
        activeOnly
    });

    if (isLoading) {
        return (
            <section aria-busy="true" className="p-6 text-text-secondary-dark">
                Memuat daftar data...
            </section>
        );
    }

    if (errorMessage) {
        return (
            <section
                role="alert"
                className="p-4 rounded-lg border border-red-200 bg-red-50 text-text-error flex items-center justify-between gap-4"
            >
                <span>{errorMessage}</span>
                <Button variantStyle="outline" size="small" onClick={reload}>
                    Coba Lagi
                </Button>
            </section>
        );
    }

    if (items.length === 0) {
        return (
            <section className="p-6 text-text-secondary-dark">
                Belum ada data tersedia.
            </section>
        );
    }

    return (
        <section className="grid gap-4">
            {items.map((item) => (
                <article
                    key={item.id}
                    className="p-4 rounded-lg border border-grey-200 bg-surface-white flex items-center justify-between gap-4"
                >
                    <div>
                        <h3 className="font-quicksand font-bold text-text-primary-dark">
                            {item.title}
                        </h3>
                    </div>
                    {onSelect && (
                        <Button size="small" onClick={() => onSelect(item)}>
                            Pilih
                        </Button>
                    )}
                </article>
            ))}
        </section>
    );
};

export default EntityFeaturePanel;
```
