import { Routes, Route } from 'react-router-dom'; // NOTA: No importamos BrowserRouter aquí
import Login from './pages/Login';
import DashboardLayout from './layouts/DashboardLayout';
import DashboardHome from './pages/DashboardHome';
import StaffPage from './pages/StaffPage';
import AccessPage from './pages/AccessPage';
import ClientsPage from "./pages/ClientsPage.jsx";
import ReceptionPage from "./pages/ReceptionPage.jsx";
import SettingsPage from "./pages/SettingsPage.jsx";
import TallerPage from "./pages/TallerPage.jsx";
import CajaPage from "./pages/CajaPage.jsx";
import HistoryPage from "./pages/HistoryPage.jsx";
import ConfigureSUNATpage from "./pages/ConfiguracionSUNAT.jsx";
import ProtectedRoute from './components/ProtectedRoute';

function App() {
    return (
        // Eliminamos <BrowserRouter> porque ya existe en main.jsx
        <Routes>
            <Route path="/" element={<Login />} />

            {/* Rutas protegidas dentro del Dashboard */}
            <Route path="/dashboard" element={<ProtectedRoute><DashboardLayout /></ProtectedRoute>}>
                <Route index element={<DashboardHome />} />
                <Route path="staff" element={<StaffPage />} />       {/* Gestión de Personal */}
                <Route path="access" element={<AccessPage />} />     {/* Gestión de Accesos */}

                {/* Placeholders para las otras rutas del menú */}
                <Route path="reception" element={<ReceptionPage/>} />
                <Route path="orders" element={<TallerPage/>} />
                <Route path="handing_over" element={<CajaPage/>} />
                <Route path="history" element={<HistoryPage/>} />
                <Route path="clients" element={<ClientsPage/>} />
                <Route path="settings" element={<SettingsPage/>} />
                <Route path="sunat-config" element={<ConfigureSUNATpage/>} />
            </Route>
        </Routes>
    );
}

export default App;