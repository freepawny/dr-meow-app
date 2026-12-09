/* ==========================================================================
   IMPORTS & UTILITIES
   ========================================================================== */
import { useNavigate } from "react-router-dom";
import NavBar from "./_components/NavBar";
import Hero from "./_sections/Hero";
import Features from "./_sections/Features";
import Pricing from "./_sections/Pricing";
import DeliveryMethods from "./_sections/DeliveryMethods";
import BeforeAfter from "./_sections/BeforeAfter";
import Branch from "./_sections/Branch";
import FAQ from "./_sections/FAQ";

/* ==========================================================================
   MAIN COMPONENT
   ========================================================================== */
/**
 * Primary public landing page assembling marketing sections and routing booking
 * or login actions into the authenticated entry flow.
 */
export default function Landing() {
    const navigate = useNavigate();

    const handleNavigateToLogin = (): void => {
        navigate("/login");
    };

    return (
        <div className="min-h-screen overflow-x-clip bg-surface-white">
            <NavBar
                loginText="Masuk"
                onLoginClick={handleNavigateToLogin}
                ctaText="Booking Sekarang"
                onCtaClick={handleNavigateToLogin}
            />
            <div className="mx-auto w-full max-w-container px-px-mobile md:px-0">
                <main className="flex flex-col gap-50 py-8 md:gap-60">
                    <Hero
                        className="pt-8 md:pt-32"
                        onBookingClick={handleNavigateToLogin}
                    />
                    <Features />
                    <Pricing onSelectPlan={handleNavigateToLogin} />
                    <DeliveryMethods />
                    <BeforeAfter />
                    <Branch />
                    <FAQ />
                </main>
                <footer className="mt-8 border-t border-grey-100 py-8 text-center font-nunito text-sm text-grey-500">
                    <p>
                        © {new Date().getFullYear()} DR. MEOWW. Hak cipta
                        dilindungi undang-undang.
                    </p>
                </footer>
            </div>
        </div>
    );
}
