import React, { useState, useEffect } from 'react';
import { Search, Wrench, Clock, Save, X, AlertCircle, List, Grid, CheckCircle, ArrowUpDown, ChevronLeft, ChevronRight } from 'lucide-react';
import { apiUrl } from '../config/api';
import { getIdUsuario } from '../utils/session';

export default function TallerPage() {
    const [tickets, setTickets] = useState([]);
    const [configColores, setConfigColores] = useState({});
    const [loading, setLoading] = useState(true);

    const [busqueda, setBusqueda] = useState("");
    const [filtroEstado, setFiltroEstado] = useState(0);
    const [modalAbierto, setModalAbierto] = useState(false);
    const [ticketSeleccionado, setTicketSeleccionado] = useState(null);

    const API_TALLER_URL = apiUrl('/api_taller.php');
    const API_ESTADOS_URL = apiUrl('/api_taller.php?accion=estados');

    const cargarDatosIniciales = async () => {
        setLoading(true);
        try {
            const [resTickets, resEstados] = await Promise.all([
                fetch(API_TALLER_URL),
                fetch(API_ESTADOS_URL)
            ]);

            const dataTickets = await resTickets.json();
            const dataEstados = await resEstados.json();

            if (dataTickets.success) {
                setTickets(dataTickets.data);
            }

            if (dataEstados.success) {
                const mapa = {};
                dataEstados.data.forEach(est => {
                    mapa[est.id] = {
                        nombre: est.nombre,
                        color: est.color || "#525252"
                    };
                });
                setConfigColores(mapa);
            }
        } catch (error) {
            console.error(error);
        } finally {
            setLoading(false);
        }
    };

    const refrescarTickets = async () => {
        try {
            const response = await fetch(API_TALLER_URL);
            const result = await response.json();
            if (result.success) setTickets(result.data);
        } catch (error) {
            console.error(error);
        }
    };

    useEffect(() => {
        cargarDatosIniciales();
    }, []);

    const guardarDiagnostico = async (e) => {
        e.preventDefault();
        if(!ticketSeleccionado) return;

        try {
            const payload = {
                id: ticketSeleccionado.ID_RECEPCION,
                diagnostico: ticketSeleccionado.Diagnostico,
                costo: parseFloat(ticketSeleccionado.Costo),
                estado: parseInt(ticketSeleccionado.EstadoId),
                idUsuario: getIdUsuario()
            };

            const response = await fetch(API_TALLER_URL, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(payload)
            });

            const result = await response.json();

            if (result.success) {
                setModalAbierto(false);
                refrescarTickets();
            } else {
                alert(result.message);
            }
        } catch (error) {
            alert(error);
        }
    };

    const getEstadoInfo = (id) => {
        return configColores[id] || { nombre: "CARGANDO...", color: "#525252" };
    };

    const ticketsFiltrados = tickets.filter(ticket => {
        const idEstado = parseInt(ticket.EstadoId);
        const term = busqueda.toLowerCase();
        const coincideTexto =
            (ticket.CodigoTicket || "").toLowerCase().includes(term) ||
            (ticket.Cliente || "").toLowerCase().includes(term) ||
            (ticket.Equipo || "").toLowerCase().includes(term);

        let coincideEstado = false;
        if (filtroEstado === 4) {
            coincideEstado = idEstado === 4;
        } else if (filtroEstado === 0) {
            coincideEstado = idEstado !== 4;
        } else {
            coincideEstado = idEstado === filtroEstado;
        }

        return coincideTexto && coincideEstado;
    });
    const [paginaActual, setPaginaActual] = useState(1);
    const [configOrden, setConfigOrden] = useState({ key: 'FechaIngreso', direction: 'desc' });
    const itemsPorPagina = 10;
    useEffect(() => {
        setPaginaActual(1);
    }, [busqueda, filtroEstado]);

    const handleOrdenar = (key) => {
        let direction = 'asc';
        if (configOrden.key === key && configOrden.direction === 'asc') {
            direction = 'desc';
        }
        setConfigOrden({ key, direction });
    };
    const ticketsOrdenados = [...ticketsFiltrados].sort((a, b) => {
        let aValue = a[configOrden.key] || '';
        let bValue = b[configOrden.key] || '';

        // Si es costo, convertir a número para ordenar bien
        if (configOrden.key === 'Costo') {
            aValue = parseFloat(aValue) || 0;
            bValue = parseFloat(bValue) || 0;
        }

        if (aValue < bValue) return configOrden.direction === 'asc' ? -1 : 1;
        if (aValue > bValue) return configOrden.direction === 'asc' ? 1 : -1;
        return 0;
    });
    const totalPaginas = Math.ceil(ticketsOrdenados.length / itemsPorPagina);
    const ticketsPaginados = ticketsOrdenados.slice(
        (paginaActual - 1) * itemsPorPagina,
        paginaActual * itemsPorPagina
    );
    return (
        <div className="p-6 bg-gray-50 dark:bg-black min-h-screen transition-colors duration-300">
            <div className="flex flex-col md:flex-row justify-between items-center mb-6 gap-4">
                <div>
                    <h1 className="text-2xl font-bold text-gray-800 dark:text-white flex items-center gap-2">
                        <Wrench className="w-8 h-8 text-indigo-600 dark:text-indigo-500" />
                        Gestión de Taller
                    </h1>
                    <p className="text-gray-500 dark:text-neutral-400 text-sm">
                        {filtroEstado === 4 ? 'Historial de equipos entregados' : 'Supervisión de trabajos activos'}
                    </p>
                </div>

                <div className="relative w-full md:w-96">
                    <Search className="absolute left-3 top-3 text-gray-400 dark:text-neutral-500 w-5 h-5" />
                    <input
                        type="text"
                        placeholder={filtroEstado === 4 ? "Buscar en historial..." : "Buscar ticket, cliente..."}
                        className="w-full pl-10 pr-4 py-2.5 border rounded-xl outline-none focus:ring-2 focus:ring-indigo-500 transition-all bg-white border-gray-200 text-gray-800 placeholder-gray-400 dark:bg-neutral-900 dark:border-neutral-800 dark:text-gray-100 dark:placeholder-neutral-500"
                        value={busqueda}
                        onChange={(e) => setBusqueda(e.target.value)}
                    />
                </div>
            </div>

            <div className="flex flex-wrap gap-2 mb-6 border-b border-gray-200 dark:border-neutral-800 pb-4">
                <button
                    onClick={() => setFiltroEstado(0)}
                    className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors flex items-center gap-2 ${
                        filtroEstado === 0
                            ? 'bg-indigo-600 text-white'
                            : 'text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-neutral-900'
                    }`}
                >
                    <Grid size={16} /> ACTIVOS
                </button>

                {Object.entries(configColores).map(([id, info]) => {
                    if (parseInt(id) === 4) return null;
                    return (
                        <button
                            key={id}
                            onClick={() => setFiltroEstado(parseInt(id))}
                            className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors border ${
                                filtroEstado === parseInt(id)
                                    ? 'text-white shadow-md'
                                    : 'bg-white text-gray-600 border-gray-200 hover:bg-gray-50 dark:bg-neutral-900 dark:text-neutral-400 dark:border-neutral-800'
                            }`}
                            style={filtroEstado === parseInt(id) ? { backgroundColor: info.color, borderColor: info.color } : {}}
                        >
                            {info.nombre}
                        </button>
                    );
                })}

                <div className="flex-grow"></div>

                <button
                    onClick={() => setFiltroEstado(4)}
                    className={`px-4 py-2 rounded-lg text-sm font-bold transition-colors flex items-center gap-2 ${
                        filtroEstado === 4
                            ? 'bg-gray-800 text-white dark:bg-white dark:text-black'
                            : 'text-gray-600 dark:text-gray-400 hover:bg-gray-200 dark:hover:bg-neutral-900'
                    }`}
                >
                    <List size={16} /> HISTORIAL ENTREGADOS
                </button>
            </div>

            {loading && (
                <div className="text-center py-20">
                    <div className="text-indigo-600 dark:text-indigo-500 animate-pulse font-medium">Cargando sistema...</div>
                </div>
            )}

            {!loading && filtroEstado === 4 && (
                <div className="bg-white dark:bg-[#1a1a1a] rounded-2xl shadow-sm border border-gray-100 dark:border-neutral-800/50 flex flex-col transition-all duration-300">
                    <div className="overflow-x-auto">
                        <table className="w-full text-left border-collapse">
                            <thead>
                            <tr className="bg-gray-50/80 dark:bg-neutral-900/50 border-b border-gray-100 dark:border-neutral-800 select-none">
                                {/* Cabeceras con eventos de ordenamiento */}
                                <th onClick={() => handleOrdenar('CodigoTicket')} className="cursor-pointer px-4 py-4 text-xs font-bold text-gray-500 dark:text-neutral-400 uppercase tracking-wider hover:bg-gray-200/50 dark:hover:bg-neutral-800/50 transition-colors">
                                    <div className="flex items-center gap-1">Ticket <ArrowUpDown className="w-3 h-3 opacity-50"/></div>
                                </th>
                                <th onClick={() => handleOrdenar('Equipo')} className="cursor-pointer px-3 py-4 text-xs font-bold text-gray-500 dark:text-neutral-400 uppercase tracking-wider hover:bg-gray-200/50 dark:hover:bg-neutral-800/50 transition-colors">
                                    <div className="flex items-center gap-1">Cliente / Equipo <ArrowUpDown className="w-3 h-3 opacity-50"/></div>
                                </th>
                                {/* Le damos el 40% del ancho a la descripción para que no se aplaste */}
                                <th className="px-3 py-4 text-xs font-bold text-gray-500 dark:text-neutral-400 uppercase tracking-wider w-2/5">
                                    Trabajo Realizado
                                </th>
                                <th onClick={() => handleOrdenar('Costo')} className="cursor-pointer px-3 py-4 text-xs font-bold text-gray-500 dark:text-neutral-400 uppercase tracking-wider text-right hover:bg-gray-200/50 dark:hover:bg-neutral-800/50 transition-colors">
                                    <div className="flex items-center justify-end gap-1"><ArrowUpDown className="w-3 h-3 opacity-50"/> Costo</div>
                                </th>
                                <th onClick={() => handleOrdenar('FechaIngreso')} className="cursor-pointer px-3 py-4 text-xs font-bold text-gray-500 dark:text-neutral-400 uppercase tracking-wider text-center hover:bg-gray-200/50 dark:hover:bg-neutral-800/50 transition-colors">
                                    <div className="flex items-center justify-center gap-1">Ingreso <ArrowUpDown className="w-3 h-3 opacity-50"/></div>
                                </th>
                                <th onClick={() => handleOrdenar('FechaEntrega')} className="cursor-pointer px-4 py-4 text-xs font-bold text-gray-500 dark:text-neutral-400 uppercase tracking-wider text-center hover:bg-gray-200/50 dark:hover:bg-neutral-800/50 transition-colors">
                                    <div className="flex items-center justify-center gap-1">Entrega <ArrowUpDown className="w-3 h-3 opacity-50"/></div>
                                </th>
                            </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-50 dark:divide-neutral-800/50">
                            {/* Iteramos sobre la lista PAGINADA */}
                            {ticketsPaginados.map((ticket) => (
                                <tr
                                    key={ticket.ID_RECEPCION}
                                    className="hover:bg-indigo-50/30 dark:hover:bg-white/[0.02] transition-colors group"
                                >
                                    <td className="px-4 py-3">
                                        <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded-lg bg-gray-50 dark:bg-neutral-900 border border-gray-200 dark:border-neutral-800 group-hover:border-indigo-200 dark:group-hover:border-indigo-900/50 transition-colors">
                                            <span className="whitespace-nowrap font-mono font-bold text-sm text-indigo-600 dark:text-indigo-400">{ticket.CodigoTicket}</span>
                                        </div>
                                    </td>
                                    <td className="px-3 py-3">
                                        <div className="flex flex-col min-w-[140px]">
                                            <span className="font-bold text-sm text-gray-900 dark:text-white leading-tight mb-0.5">{ticket.Equipo}</span>
                                            <span className="text-xs text-gray-500 dark:text-neutral-400 truncate max-w-[180px]" title={ticket.Cliente}>{ticket.Cliente}</span>
                                        </div>
                                    </td>
                                    <td className="px-3 py-3">
                                        <div className="text-xs text-gray-600 dark:text-neutral-300 line-clamp-2 bg-gray-50/50 dark:bg-neutral-900/30 p-2 rounded border border-transparent group-hover:border-gray-100 dark:group-hover:border-neutral-800 transition-colors" title={ticket.Diagnostico}>
                                            {ticket.Diagnostico || <span className="text-gray-400 italic">Sin diagnóstico registrado</span>}
                                        </div>
                                    </td>
                                    <td className="px-3 py-3 text-right">
                                            <span className="whitespace-nowrap font-bold text-sm text-gray-900 dark:text-white bg-green-50 dark:bg-green-900/10 text-green-700 dark:text-green-400 px-2.5 py-1 rounded-lg inline-block">
                                                S/{parseFloat(ticket.Costo).toFixed(2)}
                                            </span>
                                    </td>
                                    <td className="px-3 py-3 text-center">
                                        <div className="whitespace-nowrap inline-flex items-center justify-center gap-1 text-[11px] text-gray-500 dark:text-neutral-400 bg-gray-50 dark:bg-neutral-900 px-2 py-1 rounded-md border border-gray-100 dark:border-neutral-800">
                                            <Clock className="w-3 h-3" />
                                            {ticket.FechaIngreso}
                                        </div>
                                    </td>
                                    <td className="px-4 py-3 text-center">
                                        <div className="whitespace-nowrap inline-flex items-center justify-center gap-1 text-[11px] text-indigo-600 dark:text-indigo-400 bg-indigo-50 dark:bg-indigo-900/10 px-2 py-1 rounded-md border border-indigo-100 dark:border-indigo-800/30">
                                            <CheckCircle className="w-3 h-3" />
                                            {ticket.FechaEntrega || 'Desconocida'}
                                        </div>
                                    </td>
                                </tr>
                            ))}
                            </tbody>
                        </table>

                        {ticketsPaginados.length === 0 && (
                            <div className="p-12 text-center flex flex-col items-center justify-center">
                                <div className="w-14 h-14 bg-gray-50 dark:bg-neutral-900 rounded-full flex items-center justify-center mb-3 border border-gray-100 dark:border-neutral-800">
                                    <List className="w-6 h-6 text-gray-400 dark:text-neutral-500" />
                                </div>
                                <h3 className="text-base font-bold text-gray-900 dark:text-white mb-1">Sin registros</h3>
                                <p className="text-sm text-gray-500 dark:text-neutral-400">No se encontraron equipos en esta página.</p>
                            </div>
                        )}
                    </div>

                    {/* Controles de Paginación Estilo DataTables */}
                    {ticketsOrdenados.length > 0 && (
                        <div className="flex flex-col sm:flex-row items-center justify-between p-4 border-t border-gray-100 dark:border-neutral-800/50 bg-gray-50/50 dark:bg-neutral-900/20">
                            <div className="text-sm text-gray-500 dark:text-neutral-400 mb-4 sm:mb-0">
                                Mostrando del <span className="font-bold text-gray-900 dark:text-white">{(paginaActual - 1) * itemsPorPagina + 1}</span> al <span className="font-bold text-gray-900 dark:text-white">{Math.min(paginaActual * itemsPorPagina, ticketsOrdenados.length)}</span> de <span className="font-bold text-gray-900 dark:text-white">{ticketsOrdenados.length}</span> registros
                            </div>

                            <div className="flex items-center gap-2">
                                <button
                                    onClick={() => setPaginaActual(p => Math.max(1, p - 1))}
                                    disabled={paginaActual === 1}
                                    className="p-2 rounded-lg border border-gray-200 dark:border-neutral-700 text-gray-600 dark:text-neutral-300 hover:bg-gray-100 dark:hover:bg-neutral-800 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                                >
                                    <ChevronLeft className="w-4 h-4" />
                                </button>

                                <span className="text-sm font-medium px-4 py-1.5 bg-white dark:bg-neutral-800 border border-gray-200 dark:border-neutral-700 rounded-lg text-gray-700 dark:text-neutral-200">
                                    Página {paginaActual} de {totalPaginas}
                                </span>

                                <button
                                    onClick={() => setPaginaActual(p => Math.min(totalPaginas, p + 1))}
                                    disabled={paginaActual === totalPaginas}
                                    className="p-2 rounded-lg border border-gray-200 dark:border-neutral-700 text-gray-600 dark:text-neutral-300 hover:bg-gray-100 dark:hover:bg-neutral-800 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                                >
                                    <ChevronRight className="w-4 h-4" />
                                </button>
                            </div>
                        </div>
                    )}
                </div>
            )}

            {!loading && filtroEstado !== 4 && (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                    {ticketsFiltrados.map(ticket => {
                        const estadoInfo = getEstadoInfo(ticket.EstadoId);

                        return (
                            <div
                                key={ticket.ID_RECEPCION}
                                style={{ borderLeft: `4px solid ${estadoInfo.color}` }}
                                className="rounded-xl shadow-sm p-5 flex flex-col justify-between transition-all hover:-translate-y-1 hover:shadow-md bg-white dark:bg-neutral-900 dark:border dark:border-neutral-800"
                            >
                                <div className="flex justify-between items-start mb-3">
                                    <span className="font-mono font-bold text-lg text-gray-700 dark:text-gray-200">
                                        {ticket.CodigoTicket}
                                    </span>
                                    <span
                                        style={{
                                            color: estadoInfo.color,
                                            borderColor: estadoInfo.color,
                                            backgroundColor: `${estadoInfo.color}15`
                                        }}
                                        className="px-2 py-1 rounded-md text-[10px] font-bold tracking-wide border border-opacity-30"
                                    >
                                        {estadoInfo.nombre}
                                    </span>
                                </div>

                                <div className="mb-4">
                                    <h3 className="font-bold text-gray-900 dark:text-white leading-tight mb-1">{ticket.Equipo}</h3>
                                    <p className="text-sm text-gray-500 dark:text-neutral-400 mb-3 truncate">{ticket.Cliente}</p>

                                    <div className="p-3 rounded-lg text-sm mb-3 h-20 overflow-y-auto custom-scrollbar bg-gray-50 border border-gray-100 text-gray-600 dark:bg-black/50 dark:border-neutral-800 dark:text-neutral-300">
                                        <strong className="block text-[10px] text-gray-400 dark:text-neutral-500 uppercase mb-1">Falla Reportada:</strong>
                                        {ticket.Falla}
                                    </div>

                                    <div className="flex items-center text-xs text-gray-400 dark:text-neutral-500 gap-1.5">
                                        <Clock className="w-3.5 h-3.5" />
                                        {ticket.FechaIngreso}
                                    </div>
                                </div>

                                <button
                                    onClick={() => {
                                        setTicketSeleccionado({...ticket});
                                        setModalAbierto(true);
                                    }}
                                    className="w-full mt-auto py-2.5 rounded-lg font-medium transition-colors flex items-center justify-center gap-2 border bg-white border-indigo-200 text-indigo-700 hover:bg-indigo-50 dark:bg-neutral-800 dark:border-neutral-700 dark:text-white dark:hover:bg-neutral-700"
                                >
                                    <Wrench className="w-4 h-4" />
                                    Diagnosticar
                                </button>
                            </div>
                        );
                    })}
                </div>
            )}

            {!loading && filtroEstado !== 4 && ticketsFiltrados.length === 0 && (
                <div className="text-center py-20 text-gray-400 dark:text-neutral-500">
                    <AlertCircle className="w-12 h-12 mx-auto mb-2 opacity-50" />
                    <p>No se encontraron equipos activos.</p>
                </div>
            )}

            {modalAbierto && ticketSeleccionado && (
                <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center z-50 p-4 transition-opacity">
                    <div className="bg-white dark:bg-neutral-900 border dark:border-neutral-800 rounded-2xl shadow-2xl w-full max-w-2xl overflow-hidden max-h-[90vh] overflow-y-auto">
                        <div className="bg-indigo-600 dark:bg-indigo-700 p-4 flex justify-between items-center text-white sticky top-0 z-10">
                            <h2 className="text-xl font-bold flex items-center gap-2">
                                <Wrench className="w-5 h-5" />
                                {ticketSeleccionado.CodigoTicket}
                            </h2>
                            <button onClick={() => setModalAbierto(false)} className="hover:bg-white/20 p-1.5 rounded-lg transition-colors">
                                <X className="w-6 h-6" />
                            </button>
                        </div>

                        <form onSubmit={guardarDiagnostico} className="p-6">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
                                <div className="space-y-4">
                                    <div>
                                        <label className="block text-xs font-bold text-gray-500 dark:text-neutral-400 uppercase mb-1">Cliente / Equipo</label>
                                        <div className="text-gray-900 dark:text-gray-100 text-sm mb-0.5">{ticketSeleccionado.Cliente}</div>
                                        <div className="text-gray-900 dark:text-white font-bold text-lg">{ticketSeleccionado.Equipo}</div>
                                    </div>
                                    <div className="bg-red-50 dark:bg-red-900/10 p-4 rounded-xl border border-red-100 dark:border-red-900/30">
                                        <label className="block text-xs font-bold text-red-500 dark:text-red-400 uppercase mb-1">Falla Cliente</label>
                                        <p className="text-sm text-gray-700 dark:text-gray-300 leading-relaxed">{ticketSeleccionado.Falla}</p>
                                    </div>
                                </div>

                                <div className="space-y-4">
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 dark:text-neutral-300 mb-1.5">Estado Actual</label>
                                        <select
                                            value={ticketSeleccionado.EstadoId}
                                            onChange={(e) => setTicketSeleccionado({...ticketSeleccionado, EstadoId: parseInt(e.target.value)})}
                                            className="w-full border rounded-lg p-2.5 outline-none focus:ring-2 focus:ring-indigo-500 transition-all bg-white border-gray-300 text-gray-900 dark:bg-neutral-800 dark:border-neutral-700 dark:text-white"
                                        >
                                            {Object.entries(configColores).map(([id, info]) => {
                                                if (parseInt(id) === 4) return null;
                                                return (
                                                    <option key={id} value={id}>
                                                        {info.nombre}
                                                    </option>
                                                );
                                            })}
                                        </select>
                                    </div>

                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 dark:text-neutral-300 mb-1.5">Costo Total (S/)</label>
                                        <div className="relative">
                                            <span className="absolute left-3 top-2.5 text-gray-400 dark:text-neutral-500">S/</span>
                                            <input
                                                type="number"
                                                step="0.01"
                                                value={ticketSeleccionado.Costo}
                                                onChange={(e) => setTicketSeleccionado({...ticketSeleccionado, Costo: e.target.value})}
                                                className="w-full border rounded-lg p-2.5 pl-8 font-bold outline-none focus:ring-2 focus:ring-indigo-500 bg-white border-gray-300 text-gray-900 dark:bg-neutral-800 dark:border-neutral-700 dark:text-white"
                                            />
                                        </div>
                                    </div>
                                </div>
                            </div>

                            <div className="mb-6">
                                <label className="block text-sm font-medium text-gray-700 dark:text-neutral-300 mb-2">Informe Técnico</label>
                                <textarea
                                    rows="5"
                                    value={ticketSeleccionado.Diagnostico}
                                    onChange={(e) => setTicketSeleccionado({...ticketSeleccionado, Diagnostico: e.target.value})}
                                    placeholder="Detallar procedimiento, repuestos y resultado..."
                                    className="w-full border rounded-lg p-3 outline-none focus:ring-2 focus:ring-indigo-500 text-sm leading-relaxed bg-white border-gray-300 text-gray-900 dark:bg-neutral-800 dark:border-neutral-700 dark:text-white dark:placeholder-neutral-500"
                                ></textarea>
                            </div>

                            <div className="flex justify-end gap-3 pt-5 border-t border-gray-100 dark:border-neutral-800">
                                <button type="button" onClick={() => setModalAbierto(false)} className="px-5 py-2.5 text-gray-700 hover:bg-gray-100 rounded-xl transition-colors dark:text-neutral-300 dark:hover:bg-neutral-800">
                                    Cancelar
                                </button>
                                <button type="submit" className="px-6 py-2.5 bg-indigo-600 text-white rounded-xl hover:bg-indigo-700 font-medium flex items-center gap-2 shadow-lg shadow-indigo-500/30 dark:shadow-none transition-all">
                                    <Save className="w-4 h-4" /> Guardar
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}