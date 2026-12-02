import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom'; // IMPORTANTE: Agregamos el hook de navegación
import {
    Wrench, Users, ClipboardCheck, Clock, ArrowRight, Settings,
    Search, AlertCircle, CheckCircle2, Loader2, PackageCheck, Calendar
} from 'lucide-react';
import { apiUrl } from '../config/api';

// --- COMPONENTES AUXILIARES ---
const StatCard = ({ title, value, subtext, icon: Icon, bgClass, textClass, loading }) => (
    <div className="bg-white dark:bg-[#111] p-6 rounded-2xl border border-gray-100 dark:border-white/5 shadow-sm hover:shadow-md transition-shadow">
        <div className="flex justify-between items-start">
            <div>
                <p className="text-gray-500 dark:text-gray-400 text-sm font-medium">{title}</p>
                {loading ? (
                    <div className="h-9 w-16 bg-gray-200 dark:bg-neutral-800 rounded animate-pulse mt-2"></div>
                ) : (
                    <h3 className="text-3xl font-bold text-gray-900 dark:text-white mt-2">{value}</h3>
                )}
            </div>
            {/* CORRECCIÓN: Aplicamos el color de fondo al div, y el color de texto DIRECTAMENTE al Ícono */}
            <div className={`p-3 rounded-xl flex items-center justify-center ${bgClass} bg-opacity-10 dark:bg-opacity-20`}>
                <Icon size={26} className={textClass} strokeWidth={2.5} color="currentColor" />
            </div>
        </div>
        <div className="mt-4 flex items-center text-sm">
            <span className="text-gray-500 dark:text-gray-400 font-medium flex items-center gap-1">
                {subtext}
            </span>
        </div>
    </div>
);

const StatusBadge = ({ idEstado }) => {
    const config = {
        1: { texto: 'Recepcionado', clase: 'bg-purple-100 text-purple-700 border-purple-200 dark:bg-purple-900/30 dark:text-purple-300' },
        2: { texto: 'En Reparación', clase: 'bg-yellow-100 text-yellow-700 border-yellow-200 dark:bg-yellow-900/30 dark:text-yellow-300' },
        3: { texto: 'Listo', clase: 'bg-green-100 text-green-700 border-green-200 dark:bg-green-900/30 dark:text-green-300' },
        4: { texto: 'Entregado', clase: 'bg-sky-100 text-blue-700 border-sky-200 dark:bg-sky-900/30 dark:text-sky-300' }
    };

    const actual = config[idEstado] || config[1];

    return (
        <span className={`px-3 py-1.5 rounded-lg text-[11px] font-bold border ${actual.clase}`}>
            {actual.texto}
        </span>
    );
};

// --- COMPONENTE PRINCIPAL ---
export default function DashboardHome() {
    // Inicializamos el navegador de React Router
    const navigate = useNavigate();

    const [data, setData] = useState({
        stats: { EquiposTaller: 0, ListosEntrega: 0, IngresosHoy: 0, TotalClientes: 0 },
        recientes: [],
        alertas: []
    });
    const [loading, setLoading] = useState(true);

    const API_DASHBOARD = apiUrl('/api_dashboard.php');

    useEffect(() => {
        const fetchDashboard = async () => {
            try {
                const response = await fetch(API_DASHBOARD);
                const result = await response.json();
                if (result.success) {
                    setData(result.data);
                }
            } catch (error) {
                console.error("Error cargando dashboard:", error);
            } finally {
                setLoading(false);
            }
        };

        fetchDashboard();
    }, []);

    const formatRetraso = (horas) => {
        if (horas < 24) return `Hace ${horas}h`;
        const dias = Math.floor(horas / 24);
        return `Hace ${dias} día${dias > 1 ? 's' : ''}`;
    };

    return (
        <div className="space-y-8 animate-in fade-in duration-500">
            {/* CABECERA */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <h2 className="text-3xl font-bold text-gray-900 dark:text-white">Panel de Control</h2>
                    <p className="text-gray-500 dark:text-gray-400 mt-1">
                        Resumen operativo de tu taller
                    </p>
                </div>
                {/* BOTÓN FUNCIONAL: Navega a la ruta "/dashboard/reception" */}
                <button
                    onClick={() => navigate('/dashboard/reception')}
                    className="bg-indigo-600 hover:bg-indigo-700 text-white px-6 py-3 rounded-xl font-medium shadow-lg shadow-indigo-500/30 transition-all flex items-center justify-center gap-2 active:scale-95"
                >
                    <ClipboardCheck size={20} />
                    Nueva Recepción
                </button>
            </div>

            {/* TARJETAS ESTADÍSTICAS */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <StatCard
                    title="Equipos en Taller"
                    value={data.stats.EquiposTaller}
                    subtext="En proceso / diagnóstico"
                    icon={Wrench}
                    bgClass="bg-blue-500"
                    //textClass="text-blue-500"
                    loading={loading}
                />
                <StatCard
                    title="Listos para Entrega"
                    value={data.stats.ListosEntrega}
                    subtext="Pendientes de cobro"
                    icon={CheckCircle2}
                    bgClass="bg-green-500"
                    //textClass="text-green-500"
                    loading={loading}
                />
                <StatCard
                    title="Ingresos Hoy"
                    value={data.stats.IngresosHoy}
                    subtext="Equipos registrados hoy"
                    icon={Calendar}
                    bgClass="bg-orange-500"
                    //textClass="text-orange-500"
                    loading={loading}
                />
                <StatCard
                    title="Total Clientes"
                    value={data.stats.TotalClientes}
                    subtext="Registrados en la BD"
                    icon={Users}
                    bgClass="bg-purple-500"
                    //textClass="text-purple-500"
                    loading={loading}
                />
            </div>

            {/* TABLAS Y ALERTAS */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">

                {/* ÚLTIMOS TICKETS */}
                <div className="lg:col-span-2 bg-white dark:bg-[#111] rounded-2xl border border-gray-100 dark:border-white/5 shadow-sm overflow-hidden flex flex-col transition-all">
                    <div className="p-6 border-b border-gray-100 dark:border-white/5 flex justify-between items-center">
                        <h3 className="font-bold text-gray-900 dark:text-white flex items-center gap-2">
                            <Clock size={20} className="text-indigo-500" />
                            Últimas Recepciones
                        </h3>
                        {/* BOTÓN FUNCIONAL: Navega a la ruta "/dashboard/orders" */}
                        <button
                            onClick={() => navigate('/dashboard/orders')}
                            className="text-sm text-indigo-600 dark:text-indigo-400 hover:underline flex items-center gap-1 font-medium"
                        >
                            Ver Todo en Taller <ArrowRight size={14} />
                        </button>
                    </div>

                    <div className="overflow-x-auto">
                        <table className="w-full text-sm text-left">
                            <thead className="bg-gray-50/50 dark:bg-white/[0.02] text-gray-500 dark:text-gray-400">
                            <tr>
                                <th className="px-6 py-4 font-bold uppercase text-[11px] tracking-wider">Ticket</th>
                                <th className="px-6 py-4 font-bold uppercase text-[11px] tracking-wider">Cliente</th>
                                <th className="px-6 py-4 font-bold uppercase text-[11px] tracking-wider">Equipo / Serie</th>
                                <th className="px-6 py-4 font-bold uppercase text-[11px] tracking-wider text-center">Estado</th>
                            </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-50 dark:divide-white/5">
                            {loading && (
                                <tr><td colSpan="4" className="text-center py-10 text-gray-400"><Loader2 className="w-6 h-6 animate-spin mx-auto"/></td></tr>
                            )}

                            {!loading && data.recientes.length === 0 && (
                                <tr><td colSpan="4" className="text-center py-10 text-gray-400">No hay recepciones recientes</td></tr>
                            )}

                            {!loading && data.recientes.map((ticket, index) => (
                                <tr key={index} className="group hover:bg-gray-50 dark:hover:bg-white/[0.02] transition-colors">
                                    <td className="px-6 py-4 font-mono text-xs font-bold text-indigo-600 dark:text-indigo-400">
                                        {ticket.CodigoTicket}
                                    </td>
                                    <td className="px-6 py-4 font-medium text-gray-900 dark:text-white truncate max-w-[150px]">
                                        {ticket.Cliente}
                                    </td>
                                    <td className="px-6 py-4">
                                        <div className="text-gray-900 dark:text-white font-medium">{ticket.Equipo}</div>
                                        <div className="text-xs text-gray-400 mt-0.5">SN: {ticket.Serie}</div>
                                    </td>
                                    <td className="px-6 py-4 text-center">
                                        <StatusBadge idEstado={ticket.EstadoActual} />
                                    </td>
                                </tr>
                            ))}
                            </tbody>
                        </table>
                    </div>
                </div>

                {/* ALERTAS / ATENCIÓN REQUERIDA */}
                <div className="bg-white dark:bg-[#111] rounded-2xl border border-gray-100 dark:border-white/5 shadow-sm p-6 flex flex-col">
                    <h3 className="font-bold text-gray-900 dark:text-white mb-6 flex items-center gap-2">
                        <AlertCircle size={20} className="text-red-500" />
                        Atención Requerida
                    </h3>

                    <div className="space-y-4 flex-grow">
                        {loading && (
                            <div className="flex justify-center py-10 text-gray-400"><Loader2 className="w-6 h-6 animate-spin"/></div>
                        )}

                        {!loading && data.alertas.length === 0 && (
                            <div className="flex flex-col items-center justify-center text-center h-full opacity-60">
                                <PackageCheck className="w-12 h-12 text-green-500 mb-3"/>
                                <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Todo al día.</p>
                                <p className="text-xs text-gray-500 mt-1">No hay equipos con fecha de entrega vencida.</p>
                            </div>
                        )}

                        {!loading && data.alertas.map((alerta, index) => (
                            <div key={index} className="p-4 rounded-xl bg-red-50 dark:bg-red-900/10 border border-red-100 dark:border-red-900/20 transition-all hover:shadow-sm group cursor-pointer">
                                <div className="flex justify-between items-start mb-1.5">
                                    <span className="text-[10px] font-bold text-red-600 dark:text-red-400 uppercase tracking-wider bg-red-100 dark:bg-red-900/30 px-2 py-0.5 rounded">
                                        Retraso
                                    </span>
                                    <span className="text-xs font-bold text-red-500 dark:text-red-400 flex items-center gap-1">
                                        <Clock size={12}/> {formatRetraso(alerta.HorasRetraso)}
                                    </span>
                                </div>
                                <p className="text-sm font-medium text-gray-800 dark:text-gray-200 mt-2 leading-snug">
                                    El ticket <span className="font-mono text-red-600 dark:text-red-400">{alerta.CodigoTicket}</span> de {alerta.Cliente} venció su fecha estimada.
                                </p>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    );
}