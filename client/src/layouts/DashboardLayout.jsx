import { useState, useEffect } from 'react';
import { Outlet, Link, useLocation, useNavigate } from 'react-router-dom';
import {
    LayoutDashboard, ClipboardList, Wrench, History, Users, Settings,
    LogOut, Menu, X, Search, Sun, Moon, Bell, ChevronRight, ShieldCheck, UserCircle, Cog
} from 'lucide-react';
import { cerrarSesion, getUsuarioSesion } from '../utils/session';

const SidebarItem = ({ icon: Icon, text, to, active }) => (
    <Link
        to={to}
        className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-300 group
        ${active
            ? 'bg-gradient-to-r from-red-600 to-red-700 text-white shadow-lg shadow-red-500/30'
            : 'text-gray-600 dark:text-gray-400 hover:bg-red-50 dark:hover:bg-white/5 hover:text-red-600 dark:hover:text-red-400'
        }`}
    >
        <Icon size={20} className={active ? 'animate-pulse' : 'group-hover:scale-110 transition-transform'} />
        <span className="font-medium whitespace-nowrap">{text}</span>
        {active && <ChevronRight size={16} className="ml-auto opacity-70" />}
    </Link>
);

const DashboardLayout = () => {
    const [isSidebarOpen, setIsSidebarOpen] = useState(window.innerWidth > 1024);
    const [isMobile, setIsMobile] = useState(window.innerWidth < 1024);
    const [user, setUser] = useState(null); // Estado para el usuario

    const location = useLocation();
    const navigate = useNavigate();
    const [theme, setTheme] = useState(() => localStorage.getItem('theme') || 'light');

    useEffect(() => {
        const storedUser = getUsuarioSesion();
        if (!storedUser) {
            navigate('/');
            return;
        }
        setUser(storedUser);

        const handleResize = () => {
            const mobile = window.innerWidth < 1024;
            setIsMobile(mobile);
            if (!mobile) setIsSidebarOpen(true);
            else setIsSidebarOpen(false);
        };
        window.addEventListener('resize', handleResize);
        return () => window.removeEventListener('resize', handleResize);
    }, [navigate]);

    useEffect(() => {
        const root = window.document.documentElement;
        theme === 'dark' ? root.classList.add('dark') : root.classList.remove('dark');
        localStorage.setItem('theme', theme);
    }, [theme]);

    const handleLogout = () => {
        cerrarSesion();
        navigate('/');
    };

    if (!user) return null;

    const isAdmin = user.Cargo === 'Administrador';
    // const isTecnico = user.Cargo === 'Técnico'; // Para uso futuro

    return (
        <div className="flex h-screen bg-gray-100 dark:bg-[#0a0a0a] transition-colors duration-500 overflow-hidden">

            {isMobile && isSidebarOpen && (
                <div onClick={() => setIsSidebarOpen(false)} className="fixed inset-0 z-30 bg-black/50 backdrop-blur-sm transition-opacity" />
            )}

            <aside className={`fixed lg:relative z-40 h-full bg-white/80 dark:bg-black/90 backdrop-blur-xl border-r border-gray-200 dark:border-white/10 transition-all duration-300 flex flex-col ${isSidebarOpen ? 'w-72 translate-x-0' : '-translate-x-full lg:translate-x-0 lg:w-20'} `}>
                <div className="h-20 flex items-center justify-center border-b border-gray-200 dark:border-white/10 relative">
                    <h1 className={`font-black text-2xl tracking-tighter bg-gradient-to-r from-red-600 to-red-400 bg-clip-text text-transparent transition-all ${!isSidebarOpen && 'lg:hidden'}`}>KERNEL</h1>
                    <span className={`text-red-600 font-bold text-3xl ${isSidebarOpen ? 'hidden' : 'hidden lg:block'}`}>K</span>
                    {isMobile && <button onClick={() => setIsSidebarOpen(false)} className="absolute right-4 text-gray-500 hover:text-red-500"><X size={24} /></button>}
                </div>

                <nav className="flex-1 px-4 py-6 space-y-2 overflow-y-auto custom-scrollbar">
                    <SidebarItem icon={LayoutDashboard} text="Dashboard" to="/dashboard" active={location.pathname === '/dashboard'} />

                    <div className="pt-4 pb-2"><p className={`px-4 text-xs font-bold text-gray-400 uppercase tracking-wider ${(!isSidebarOpen && !isMobile) && 'hidden'}`}>Taller</p></div>
                    <SidebarItem icon={ClipboardList} text="Nueva Recepción" to="/dashboard/reception" active={location.pathname.includes('reception')} />
                    <SidebarItem icon={Wrench} text="Taller" to="/dashboard/orders" active={location.pathname.includes('orders')} />
                    <SidebarItem icon={Cog} text="Entrega Caja" to="/dashboard/handing_over" active={location.pathname.includes('handing_over')} />
                    <SidebarItem icon={History} text="Historial Equipos" to="/dashboard/history" active={location.pathname.includes('history')} />
                    <SidebarItem icon={Users} text="Clientes" to="/dashboard/clients" active={location.pathname.includes('clients')} />

                    {/* SOLO ADMINISTRADORES VEN ESTO */}
                    {isAdmin && (
                        <>
                            <div className="pt-4 pb-2"><p className={`px-4 text-xs font-bold text-gray-400 uppercase tracking-wider ${(!isSidebarOpen && !isMobile) && 'hidden'}`}>Administración</p></div>
                            <SidebarItem icon={UserCircle} text="Personal" to="/dashboard/staff" active={location.pathname.includes('staff')} />
                            <SidebarItem icon={ShieldCheck} text="Accesos y Usuarios" to="/dashboard/access" active={location.pathname.includes('access')} />
                            <SidebarItem icon={Settings} text="Configuración" to="/dashboard/settings" active={location.pathname.includes('settings')} />
                            <SidebarItem icon={Settings} text="Configuración SUNAT" to="/dashboard/sunat-config" active={location.pathname.includes('sunat-config')} />
                        </>
                    )}
                </nav>

                <div className="p-4 border-t border-gray-200 dark:border-white/10">
                    <div className={`mb-4 px-2 flex items-center gap-3 ${(!isSidebarOpen && !isMobile) && 'hidden'}`}>
                        <div className="h-10 w-10 rounded-full bg-red-100 dark:bg-red-900/30 flex items-center justify-center text-red-600 font-bold">
                            {user.empNombres?.charAt(0)}{user.empApellidos?.charAt(0)}
                        </div>
                        <div className="overflow-hidden">
                            <p className="text-sm font-bold text-gray-900 dark:text-white truncate">{user.empNombres}</p>
                            <p className="text-xs text-gray-500 truncate">{user.Cargo}</p>
                        </div>
                    </div>
                    <button onClick={handleLogout} className="flex items-center gap-3 w-full px-4 py-3 rounded-xl text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 transition-all group">
                        <LogOut size={20} className="group-hover:-translate-x-1 transition-transform"/>
                        <span className={`font-medium ${(!isSidebarOpen && !isMobile) && 'hidden'}`}>Cerrar Sesión</span>
                    </button>
                </div>
            </aside>

            {/* MAIN CONTENT */}
            <div className="flex-1 flex flex-col min-w-0">
                <header className="h-20 px-8 flex items-center justify-between z-30">
                    <div className="flex items-center gap-4">
                        <button onClick={() => setIsSidebarOpen(!isSidebarOpen)} className="p-2 rounded-lg hover:bg-gray-200 dark:hover:bg-white/10 text-gray-600 dark:text-gray-300 transition-colors">
                            <Menu size={24} />
                        </button>
                        <h2 className="text-xl font-bold text-gray-800 dark:text-white hidden md:block">
                            Hola, {user.empNombres || 'Usuario'} 👋
                        </h2>
                    </div>

                    <div className="flex items-center gap-4">
                        <button onClick={() => setTheme(theme === 'light' ? 'dark' : 'light')} className="p-2 rounded-full hover:bg-gray-200 dark:hover:bg-white/10 text-gray-600 dark:text-yellow-400 transition-transform hover:rotate-12">
                            {theme === 'light' ? <Moon size={20} /> : <Sun size={20} />}
                        </button>
                    </div>
                </header>

                <main className="flex-1 overflow-y-auto p-4 md:p-8 custom-scrollbar">
                    <div className="max-w-7xl mx-auto animate-fade-in">
                        <Outlet />
                    </div>
                </main>
            </div>
        </div>
    );
};

export default DashboardLayout;