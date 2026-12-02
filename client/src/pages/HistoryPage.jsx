import React, { useState } from 'react';
import {
    Search, User, MonitorSmartphone, Clock, CheckCircle,
    Wrench, ChevronDown, ChevronUp, FileText, Laptop
} from 'lucide-react';
import { apiUrl } from '../config/api';

export default function HistoryPage() {
    // --- ESTADOS PARA LA INTERFAZ ---
    const [dniBusqueda, setDniBusqueda] = useState('');
    const [buscando, setBuscando] = useState(false);
    const [equipoExpandido, setEquipoExpandido] = useState(null);
    const [clienteEncontrado, setClienteEncontrado] = useState(false);

    // --- ESTADOS PARA LOS DATOS REALES DE BD ---
    const [datosCliente, setDatosCliente] = useState(null);
    const [equiposCliente, setEquiposCliente] = useState([]);

    const API_HISTORY = apiUrl('/api_history.php');

    // --- FUNCIONES DE INTERFAZ ---
    const handleBuscar = async (e) => {
        e.preventDefault();
        if (!dniBusqueda.trim()) return;

        setBuscando(true);
        setClienteEncontrado(false);

        try {
            const response = await fetch(`${API_HISTORY}?documento=${dniBusqueda.trim()}`);
            const result = await response.json();

            if (result.success) {
                setDatosCliente(result.data.cliente);
                setEquiposCliente(result.data.equipos);
                setClienteEncontrado(true);
                setEquipoExpandido(null); // Resetea acordeón abierto anterior
            } else {
                alert(result.message);
                setDatosCliente(null);
                setEquiposCliente([]);
            }
        } catch (error) {
            console.error("Error al buscar historial:", error);
            alert("Ocurrió un error al intentar conectarse al servidor.");
        } finally {
            setBuscando(false);
        }
    };

    const toggleEquipo = (id) => {
        if (equipoExpandido === id) {
            setEquipoExpandido(null);
        } else {
            setEquipoExpandido(id);
        }
    };

    return (
        <div className="p-6 bg-gray-50 dark:bg-black min-h-screen transition-colors duration-300">
            {/* ENCABEZADO Y BÚSQUEDA */}
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
                <div>
                    <h1 className="text-2xl font-bold text-gray-800 dark:text-white flex items-center gap-2">
                        <FileText className="w-8 h-8 text-indigo-600 dark:text-indigo-500" />
                        Historial de Cliente
                    </h1>
                    <p className="text-gray-500 dark:text-neutral-400 text-sm mt-1">
                        Consulta el registro de equipos y servicios por DNI o RUC
                    </p>
                </div>

                <form onSubmit={handleBuscar} className="w-full md:w-[400px]">
                    <div className="relative flex items-center">
                        <Search className="absolute left-3.5 text-gray-400 dark:text-neutral-500 w-5 h-5" />
                        <input
                            type="text"
                            placeholder="Ingrese DNI o RUC del cliente..."
                            className="w-full pl-11 pr-24 py-3 rounded-xl outline-none focus:ring-2 focus:ring-indigo-500 transition-all bg-white border border-gray-200 text-gray-800 placeholder-gray-400 dark:bg-[#1a1a1a] dark:border-neutral-800 dark:text-gray-100 shadow-sm"
                            value={dniBusqueda}
                            onChange={(e) => setDniBusqueda(e.target.value)}
                        />
                        <button
                            type="submit"
                            disabled={buscando}
                            className="absolute right-1.5 px-4 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-medium rounded-lg transition-colors disabled:opacity-70"
                        >
                            {buscando ? 'Buscando...' : 'Buscar'}
                        </button>
                    </div>
                </form>
            </div>

            {/* ESTADO INICIAL (SIN BÚSQUEDA) */}
            {!clienteEncontrado && !buscando && (
                <div className="flex flex-col items-center justify-center py-20 px-4 border-2 border-dashed border-gray-200 dark:border-neutral-800 rounded-2xl bg-white/50 dark:bg-[#1a1a1a]/50">
                    <div className="w-20 h-20 bg-indigo-50 dark:bg-indigo-900/20 rounded-full flex items-center justify-center mb-4">
                        <Search className="w-10 h-10 text-indigo-300 dark:text-indigo-700" />
                    </div>
                    <h3 className="text-lg font-bold text-gray-700 dark:text-gray-300 mb-2">Búsqueda de Historial</h3>
                    <p className="text-gray-500 dark:text-neutral-500 text-center max-w-md">
                        Ingrese el DNI o RUC del cliente en la barra superior para ver todos los equipos que ha ingresado y su historial de reparaciones.
                    </p>
                </div>
            )}

            {/* RESULTADOS DE LA BÚSQUEDA */}
            {clienteEncontrado && datosCliente && (
                <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">

                    {/* TARJETA DEL CLIENTE */}
                    <div className="bg-white dark:bg-[#1a1a1a] rounded-2xl p-6 shadow-sm border border-gray-100 dark:border-neutral-800 flex flex-col md:flex-row items-start md:items-center gap-6">
                        <div className="w-16 h-16 bg-gradient-to-br from-indigo-100 to-blue-50 dark:from-indigo-900/40 dark:to-blue-900/20 rounded-full flex items-center justify-center flex-shrink-0 border border-indigo-200 dark:border-indigo-800/50">
                            <User className="w-8 h-8 text-indigo-600 dark:text-indigo-400" />
                        </div>
                        <div className="flex-grow grid grid-cols-1 md:grid-cols-3 gap-4 w-full">
                            <div>
                                <p className="text-xs font-bold text-gray-400 dark:text-neutral-500 uppercase tracking-wider mb-1">Cliente / Empresa</p>
                                <p className="text-lg font-bold text-gray-900 dark:text-white">{datosCliente.nombres}</p>
                            </div>
                            <div>
                                <p className="text-xs font-bold text-gray-400 dark:text-neutral-500 uppercase tracking-wider mb-1">Documento / Teléfono</p>
                                <p className="text-sm font-medium text-gray-700 dark:text-neutral-300 flex items-center gap-2">
                                    <span className="bg-gray-100 dark:bg-neutral-800 px-2 py-0.5 rounded text-xs">{datosCliente.documento}</span>
                                    {datosCliente.telefono}
                                </p>
                            </div>
                            <div>
                                <p className="text-xs font-bold text-gray-400 dark:text-neutral-500 uppercase tracking-wider mb-1">Dirección</p>
                                <p className="text-sm font-medium text-gray-700 dark:text-neutral-300 truncate" title={datosCliente.direccion}>
                                    {datosCliente.direccion}
                                </p>
                            </div>
                        </div>
                    </div>

                    <h2 className="text-lg font-bold text-gray-800 dark:text-gray-200 flex items-center gap-2 pt-2">
                        <Laptop className="w-5 h-5" /> Equipos Registrados ({equiposCliente.length})
                    </h2>

                    {/* LISTA DE EQUIPOS (ACORDEÓN) */}
                    <div className="space-y-4">
                        {equiposCliente.length === 0 && (
                            <p className="text-gray-500 text-sm">Este cliente está registrado, pero aún no tiene equipos en su historial.</p>
                        )}

                        {equiposCliente.map((equipo) => (
                            <div key={equipo.id} className="bg-white dark:bg-[#1a1a1a] rounded-2xl shadow-sm border border-gray-100 dark:border-neutral-800 overflow-hidden transition-all duration-300 hover:border-indigo-200 dark:hover:border-indigo-900/50">
                                {/* CABECERA DEL EQUIPO */}
                                <div
                                    onClick={() => toggleEquipo(equipo.id)}
                                    className="p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between cursor-pointer group"
                                >
                                    <div className="flex items-center gap-4">
                                        <div className="w-12 h-12 bg-gray-50 dark:bg-neutral-900 rounded-xl flex items-center justify-center border border-gray-200 dark:border-neutral-800 group-hover:bg-indigo-50 dark:group-hover:border-indigo-200 transition-colors">
                                            <MonitorSmartphone className="w-6 h-6 text-gray-500 dark:text-neutral-400 group-hover:text-indigo-600 dark:group-hover:text-indigo-400" />
                                        </div>
                                        <div>
                                            <h3 className="font-bold text-gray-900 dark:text-white text-lg flex items-center gap-2">
                                                {equipo.tipo} {equipo.marca} {equipo.modelo}
                                            </h3>
                                            <p className="text-sm text-gray-500 dark:text-neutral-400 font-mono mt-0.5">S/N: {equipo.serie}</p>
                                        </div>
                                    </div>

                                    <div className="flex items-center gap-4 mt-4 sm:mt-0 w-full sm:w-auto justify-between sm:justify-end">
                                        <div className="text-sm bg-gray-100 dark:bg-neutral-800 text-gray-600 dark:text-neutral-300 px-3 py-1 rounded-lg font-medium">
                                            {equipo.historial.length} registros
                                        </div>
                                        <div className="p-2 rounded-full bg-gray-50 dark:bg-neutral-900 text-gray-400 group-hover:text-indigo-600 transition-colors">
                                            {equipoExpandido === equipo.id ? <ChevronUp size={20} /> : <ChevronDown size={20} />}
                                        </div>
                                    </div>
                                </div>

                                {/* LÍNEA DE TIEMPO DEL HISTORIAL (EXPANDIBLE) */}
                                {equipoExpandido === equipo.id && (
                                    <div className="border-t border-gray-100 dark:border-neutral-800 bg-gray-50/50 dark:bg-[#151515] p-6 animate-in slide-in-from-top-2 duration-200">
                                        <div className="relative border-l-2 border-indigo-100 dark:border-neutral-800 ml-3 md:ml-6 space-y-8">

                                            {equipo.historial.map((ticket, index) => (
                                                <div key={index} className="relative pl-6 md:pl-8">
                                                    {/* PUNTO EN LA LÍNEA DE TIEMPO */}
                                                    <div className="absolute -left-[9px] top-1.5 w-4 h-4 rounded-full bg-white dark:bg-[#1a1a1a] border-2 border-indigo-500 dark:border-indigo-400 ring-4 ring-gray-50 dark:ring-[#151515]"></div>

                                                    {/* CONTENIDO DEL TICKET */}
                                                    <div className="bg-white dark:bg-neutral-900 p-5 rounded-xl border border-gray-200 dark:border-neutral-800 shadow-sm hover:shadow-md transition-shadow">
                                                        <div className="flex flex-col sm:flex-row justify-between items-start mb-3 gap-2">
                                                            <div className="flex items-center gap-2">
                                                                <span className="font-mono font-bold text-indigo-600 dark:text-indigo-400 text-sm bg-indigo-50 dark:bg-indigo-900/10 px-2 py-1 rounded-md border border-indigo-100 dark:border-indigo-800/30">
                                                                    {ticket.ticket}
                                                                </span>
                                                                <span className="flex items-center gap-1 text-xs font-medium text-gray-500 dark:text-neutral-400 bg-gray-100 dark:bg-neutral-800 px-2 py-1 rounded-md border border-gray-200 dark:border-neutral-700">
                                                                    <Clock className="w-3 h-3" /> {ticket.fecha}
                                                                </span>
                                                            </div>
                                                            <span className={`text-xs font-bold px-2.5 py-1 rounded-md border ${
                                                                ticket.estado === 'Entregado'
                                                                    ? 'bg-green-50 text-green-700 border-green-200 dark:bg-green-900/10 dark:text-green-400 dark:border-green-800/30'
                                                                    : 'bg-yellow-50 text-yellow-700 border-yellow-200 dark:bg-yellow-900/10 dark:text-yellow-400 dark:border-yellow-800/30'
                                                            }`}>
                                                                {ticket.estado}
                                                            </span>
                                                        </div>

                                                        <div className="mb-3">
                                                            <span className="text-xs font-bold text-gray-400 dark:text-neutral-500 uppercase">Falla Reportada</span>
                                                            <p className="text-sm font-medium text-gray-800 dark:text-gray-200 mt-0.5">{ticket.falla}</p>
                                                        </div>

                                                        <div className="bg-gray-50 dark:bg-[#1a1a1a] p-3 rounded-lg border border-gray-100 dark:border-neutral-800 mb-3">
                                                            <span className="flex items-center gap-1.5 text-xs font-bold text-gray-500 dark:text-neutral-400 uppercase mb-1">
                                                                <Wrench className="w-3.5 h-3.5" /> Informe Técnico
                                                            </span>
                                                            <p className="text-sm text-gray-600 dark:text-neutral-300 leading-relaxed whitespace-pre-line">
                                                                {ticket.diagnostico}
                                                            </p>
                                                        </div>

                                                        <div className="flex justify-end pt-2 border-t border-gray-100 dark:border-neutral-800">
                                                            <span className="text-sm font-bold text-gray-900 dark:text-white">
                                                                Costo: S/ {ticket.costo}
                                                            </span>
                                                        </div>
                                                    </div>
                                                </div>
                                            ))}

                                        </div>
                                    </div>
                                )}
                            </div>
                        ))}
                    </div>
                </div>
            )}
        </div>
    );
}