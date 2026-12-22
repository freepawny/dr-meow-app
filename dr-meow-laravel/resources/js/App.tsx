import { BrowserRouter, Routes, Route } from "react-router-dom";
import Landing from "./pages/landing/Landing";
import LoginPage from "./pages/auth/LoginPage";
import AdminQueuePage from "./pages/dashboard/AdminQueuePage";
import DashboardPage from "./pages/dashboard/DashboardPage";

export default function App() {
    return (
        <BrowserRouter>
            <Routes>
                <Route path="/" element={<Landing />} />
                <Route path="/login" element={<LoginPage />} />
                <Route path="/dashboard" element={<AdminQueuePage />} />
                <Route path="/dashboard/services" element={<DashboardPage />} />
            </Routes>
        </BrowserRouter>
    );
}
