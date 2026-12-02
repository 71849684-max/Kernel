import { useState, useEffect, useMemo } from 'react';
// 1. CORRECCIÓN: Agregamos el import de useNavigate
import { useNavigate } from 'react-router-dom';
import { User, Lock, Eye, EyeOff, Loader2, ShieldCheck, Moon, Sun } from 'lucide-react';

import logoKernel from '../assets/logo_kernel.png';
import { apiUrl } from '../config/api';

// --- COMPONENTE METEORITO ---
const Meteor = ({ delay, left, top, duration }) => {
    return (
        <span
            className="absolute h-1 w-1 rounded-full bg-red-600 shadow-[0_0_15px_4px_#ef4444] rotate-[215deg] animate-meteor"
            style={{
                top: top + '%',
                left: left + '%',
                animationDelay: delay + 's',
                animationDuration: duration + 's',
            }}
        >
            <div className="pointer-events-none absolute top-1/2 -z-10 h-[1px] w-[150px] -translate-y-1/2 bg-gradient-to-r from-red-600 to-transparent" />
        </span>
    );
};

const Login = () => {
    // 2. CORRECCIÓN: Inicializamos el hook de navegación
    const navigate = useNavigate();

    const [formData, setFormData] = useState({ usuario: '', password: '' });
    const [showPassword, setShowPassword] = useState(false);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);

    const [theme, setTheme] = useState(() => {
        if (typeof window !== 'undefined') {
            return localStorage.getItem('theme') || 'light';
        }
        return 'light';
    });

    useEffect(() => {
        const root = window.document.documentElement;
        if (theme === 'dark') {
            root.classList.add('dark');
        } else {
            root.classList.remove('dark');
        }
        localStorage.setItem('theme', theme);
    }, [theme]);

    const toggleTheme = () => {
        setTheme(prevTheme => (prevTheme === 'light' ? 'dark' : 'light'));
    };

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
        if (error) setError(null);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError(null);

        try {
            const response = await fetch(apiUrl('/login_api.php'), {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(formData),
            });

            if (!response.ok) {
                throw new Error(`Error del servidor: ${response.status}`);
            }

            const result = await response.json();

            if (result.success) {
                localStorage.setItem('usuario_activo', JSON.stringify(result.user_data));
                // 3. Ahora sí funcionará esta línea porque ya definimos 'navigate' arriba
                navigate('/dashboard');
            } else {
                setError(result.message || "Credenciales incorrectas");
            }
        } catch (err) {
            console.error("Error detallado:", err);
            setError("No se pudo conectar. Verifica que PHP esté corriendo en el puerto 8000.");
        } finally {
            setLoading(false);
        }
    };

    const meteors = useMemo(() => {
        return Array.from({ length: 40 }).map((_, index) => ({
            id: index,
            left: Math.floor(Math.random() * 100),
            top: Math.floor(Math.random() * 60) - 40,
            delay: Math.random() * 5,
            duration: Math.floor(Math.random() * 3) + 2,
        }));
    }, []);

    return (
        <div className="relative min-h-screen w-full flex items-center justify-center overflow-hidden transition-colors duration-500">
            <div className="absolute inset-0 z-0 bg-gray-200 dark:bg-black transition-colors duration-500"></div>

            <div className="absolute inset-0 z-10 pointer-events-none overflow-hidden">
                {meteors.map((m) => (
                    <Meteor key={m.id} {...m} />
                ))}
            </div>

            <button
                onClick={toggleTheme}
                className="absolute top-5 right-5 z-50 p-3 rounded-full bg-white/30 dark:bg-white/10 backdrop-blur-md border border-white/20 text-gray-800 dark:text-yellow-400 shadow-lg hover:scale-110 transition-all"
            >
                {theme === 'light' ? <Moon size={24} /> : <Sun size={24} />}
            </button>
            <div className="relative z-20 flex w-full max-w-6xl h-[80vh] shadow-2xl rounded-3xl overflow-hidden">
                <div className="w-full lg:w-1/2 p-8 lg:p-16 flex flex-col justify-center
                        bg-white/60 dark:bg-black/40 backdrop-blur-xl border-r border-white/10">

                    <div className="lg:hidden text-center mb-8">
                        <img src={logoKernel} alt="Kernel" className="w-20 mx-auto" />
                    </div>
                    <div className="mb-8">
                        <h2 className="text-4xl font-extrabold text-gray-900 dark:text-white mb-2">
                            Bienvenido
                        </h2>
                        <p className="text-gray-600 dark:text-gray-300 text-lg">
                            Ingresa a la plataforma de gestión de inventario.
                        </p>
                    </div>
                    {error && (
                        <div className="mb-6 p-4 rounded-xl bg-red-500/10 border border-red-500/50 flex items-center gap-3 text-red-700 dark:text-red-400">
                            <ShieldCheck className="w-5 h-5 shrink-0" />
                            <span className="text-sm font-medium">{error}</span>
                        </div>
                    )}
                    <form onSubmit={handleSubmit} className="space-y-5">
                        <div className="space-y-2">
                            <label className="text-sm font-bold text-gray-700 dark:text-gray-300">Usuario</label>
                            <div className="relative group">
                                <User className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400 group-focus-within:text-red-600 transition-colors" />
                                <input
                                    type="text"
                                    name="usuario"
                                    required
                                    className="w-full pl-12 pr-4 py-3.5 bg-white/50 dark:bg-white/5 border border-gray-300 dark:border-white/10 rounded-xl outline-none focus:ring-2 focus:ring-red-500/50 focus:border-red-500 text-gray-900 dark:text-white placeholder-gray-500 transition-all backdrop-blur-sm"
                                    placeholder="Ej. admin"
                                    value={formData.usuario}
                                    onChange={handleChange}
                                />
                            </div>
                        </div>

                        <div className="space-y-2">
                            <label className="text-sm font-bold text-gray-700 dark:text-gray-300">Contraseña</label>
                            <div className="relative group">
                                <Lock className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400 group-focus-within:text-red-600 transition-colors" />
                                <input
                                    type={showPassword ? "text" : "password"}
                                    name="password"
                                    required
                                    className="w-full pl-12 pr-12 py-3.5 bg-white/50 dark:bg-white/5 border border-gray-300 dark:border-white/10 rounded-xl outline-none focus:ring-2 focus:ring-red-500/50 focus:border-red-500 text-gray-900 dark:text-white placeholder-gray-500 transition-all backdrop-blur-sm"
                                    placeholder="••••••••"
                                    value={formData.password}
                                    onChange={handleChange}
                                />
                                <button
                                    type="button"
                                    onClick={() => setShowPassword(!showPassword)}
                                    className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-800 dark:hover:text-white cursor-pointer"
                                >
                                    {showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                                </button>
                            </div>
                        </div>

                        <div className="flex items-center justify-between">
                            <label className="flex items-center cursor-pointer">
                                <input type="checkbox" className="w-4 h-4 text-red-600 rounded border-gray-300 focus:ring-red-500" />
                                <span className="ml-2 text-sm text-gray-600 dark:text-gray-400">Recordarme</span>
                            </label>
                            <a href="#" className="text-sm font-bold text-red-600 hover:text-red-500">¿Olvidaste tu contraseña?</a>
                        </div>

                        <button
                            type="submit"
                            disabled={loading}
                            className="w-full py-3.5 px-4 rounded-xl text-white font-bold text-lg bg-gradient-to-r from-red-600 to-red-700 hover:from-red-500 hover:to-red-600 shadow-lg transform hover:-translate-y-0.5 transition-all disabled:opacity-70 disabled:cursor-not-allowed flex justify-center items-center gap-2"
                        >
                            {loading ? <Loader2 className="animate-spin h-6 w-6" /> : "Iniciar Sesión"}
                        </button>
                    </form>

                    <p className="mt-8 text-center text-xs text-gray-500">
                        © 2026 Kernel System S.A.C.
                    </p>
                </div>

                <div className="hidden lg:flex w-1/2 flex-col justify-center items-center text-center p-12 relative
                        bg-white/40 dark:bg-black/40 backdrop-blur-xl">

                    <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-red-600 rounded-full mix-blend-multiply dark:mix-blend-screen filter blur-[120px] opacity-20 animate-pulse"></div>

                    <div className="relative z-10">
                        <img src={logoKernel} alt="Kernel" className="w-48 mx-auto mb-8 drop-shadow-2xl hover:scale-105 transition-transform" />
                        <h1 className="text-6xl font-black text-gray-900 dark:text-white mb-4 tracking-tighter">
                            KERNEL
                        </h1>
                        <p className="text-xl font-medium text-gray-700 dark:text-gray-200 max-w-sm mx-auto leading-relaxed">
                            "Sistema de control preciso de reparación de equipos."
                        </p>
                    </div>
                </div>

            </div>
        </div>
    );
};

export default Login;