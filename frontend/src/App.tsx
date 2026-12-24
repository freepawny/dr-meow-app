import { BrowserRouter, Routes, Route } from "react-router-dom";
import Landing from "./pages/landing/Landing";
import LoginPage from "./pages/auth/LoginPage";
import RegisterPage from "./pages/auth/RegisterPage";
import AdminQueuePage from "./pages/dashboard/AdminQueuePage";
import DashboardPage from "./pages/dashboard/DashboardPage";
import CustomersDirectoryPage from "./pages/dashboard/CustomersDirectoryPage";
import CustomerPortalPage from "./pages/portal/CustomerPortalPage";

export default function App() {
    return (
        <BrowserRouter>
            <Routes>
                <Route path="/" element={<Landing />} />
                <Route path="/login" element={<LoginPage />} />
                <Route path="/register" element={<RegisterPage />} />
                <Route path="/dashboard" element={<AdminQueuePage />} />
                <Route path="/dashboard/services" element={<DashboardPage />} />
                <Route
                    path="/dashboard/customers"
                    element={<CustomersDirectoryPage />}
                />
                <Route path="/portal" element={<CustomerPortalPage />} />
            </Routes>
        </BrowserRouter>
    );
}
