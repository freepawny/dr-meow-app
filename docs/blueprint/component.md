# Blueprint: UI Component (`resources/js/components/`)

> **Aturan Kunci:** Komponen presentasional reusable dengan interface TypeScript eksplisit + JSDoc, elemen HTML semantik, atribut aksesibilitas Web (`aria-*`, `focus-visible:ring-2`), serta design token Tailwind v4 (`index.css`) via helper `cn()`. Nol pemanggilan API.

```tsx
/* ==========================================================================
   IMPORTS & UTILITIES
   ========================================================================== */
import React from "react";
import { cn } from "@/lib/utils";

/* ==========================================================================
   TYPES & INTERFACES
   ========================================================================== */
/** Visual variant options for the ActionCard component. */
export type ActionCardVariant = "default" | "highlight";

/**
 * Props for the reusable ActionCard interactive component.
 */
export interface ActionCardProps
    extends React.ButtonHTMLAttributes<HTMLButtonElement> {
    /** Main heading text displayed inside the card. */
    title: string;
    /** Supporting description displayed under the heading. */
    description?: string;
    /**
     * Visual emphasis variant.
     * @defaultValue "default"
     */
    variant?: ActionCardVariant;
}

/* ==========================================================================
   MAIN COMPONENT
   ========================================================================== */
/**
 * Accessible interactive card button using semantic HTML and Tailwind v4 theme tokens.
 */
export const ActionCard = React.forwardRef<HTMLButtonElement, ActionCardProps>(
    (
        {
            title,
            description,
            variant = "default",
            disabled = false,
            className,
            ...props
        },
        ref
    ) => {
        const variantClasses: Record<ActionCardVariant, string> = {
            default: "border-grey-200 bg-surface-white hover:bg-primary-50",
            highlight: "border-primary-400 bg-surface-primary-subtle hover:bg-primary-100"
        };

        return (
            <button
                ref={ref}
                type="button"
                disabled={disabled}
                aria-disabled={disabled}
                className={cn(
                    "w-full min-h-11 p-4 rounded-lg border text-left transition-colors outline-none cursor-pointer",
                    "focus-visible:ring-2 focus-visible:ring-primary-500 focus-visible:ring-offset-2",
                    variantClasses[variant],
                    disabled && "opacity-60 cursor-not-allowed pointer-events-none",
                    className
                )}
                {...props}
            >
                <span className="block font-quicksand font-bold text-text-primary-dark">
                    {title}
                </span>
                {description && (
                    <span className="mt-1 block font-nunito text-sm text-text-secondary-dark">
                        {description}
                    </span>
                )}
            </button>
        );
    }
);

ActionCard.displayName = "ActionCard";

export default ActionCard;
```
