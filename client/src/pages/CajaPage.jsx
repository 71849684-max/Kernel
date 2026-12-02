import React, { useState } from 'react';
import { Search, DollarSign, PackageCheck, Printer, User, Smartphone, AlertCircle, CheckCircle, FileText } from 'lucide-react';
import { apiUrl } from '../config/api';
import { getIdUsuario } from '../utils/session';

export default function CajaPage() {
    const [busqueda, setBusqueda] = useState("");
    const [ticket, setTicket] = useState(null);
    const [metodoPago, setMetodoPago] = useState("Efectivo");
    const [loading, setLoading] = useState(false);
    const [procesando, setProcesando] = useState(false);

    // --- NUEVO: ESTADOS PARA SUNAT ---
    const [tipoComprobante, setTipoComprobante] = useState("00"); // '00' = Ticket, '03' = Boleta, '01' = Factura
    const [incluyeIGV, setIncluyeIGV] = useState(true);           // Por defecto asumimos que el precio dado ya tenía IGV

    const API_CAJA = apiUrl('/api_caja.php');
    const TICKET_IMPRESION_URL = apiUrl('/reportes/imprimir_caja_ticket.php');

    // --- 1. BUSCAR TICKET (GET) ---
    const buscarTicket = async (e) => {
        e.preventDefault();
        if (!busqueda.trim()) return;

        setLoading(true);
        setTicket(null);
        setTipoComprobante("00"); // Resetear al buscar uno nuevo
        setIncluyeIGV(true);

        try {
            const response = await fetch(`${API_CAJA}?codigo=${busqueda.trim()}`);
            const result = await response.json();

            if (result.success) {
                setTicket(result.data);
            } else {
                alert(result.message);
            }
        } catch (error) {
            console.error("Error buscando ticket:", error);
            alert("Error de conexión con el servidor. Verifica que tu API PHP esté corriendo.");
        } finally {
            setLoading(false);
        }
    };

    // --- CÁLCULOS DINÁMICOS DE IGV EN TIEMPO REAL ---
    // Si elige Boleta/Factura y NO incluye IGV, calculamos el 18% extra para mostrarlo en pantalla
    const extraIGV = (ticket && tipoComprobante !== "00" && !incluyeIGV) ? (ticket.costoTotal * 0.18) : 0;
    const totalFinal = ticket ? (ticket.costoTotal + extraIGV) : 0;
    const saldoFinal = ticket ? (ticket.saldo + extraIGV) : 0;

    // --- 2. PROCESAR COBRO Y ENTREGA (POST) ---
    const procesarEntrega = async () => {
        if (!ticket) return;

        // Validar Factura
        if (tipoComprobante === '01') {
            const confirmarRUC = window.confirm("Para emitir Factura, asegúrate de que el cliente tenga un RUC registrado válido. ¿Deseas continuar?");
            if (!confirmarRUC) return;
        }

        if (ticket.estado < 3) {
            const confirmar = window.confirm("⚠️ Este equipo NO figura como 'Terminado' en el Taller. ¿Deseas entregarlo de todos modos?");
            if (!confirmar) return;
        }

        const msjPago = saldoFinal > 0
            ? `¿Confirmar recepción de S/ ${saldoFinal.toFixed(2)} por ${metodoPago} y generar comprobante?`
            : `El saldo es S/ 0.00. ¿Confirmar entrega del equipo?`;

        if (!window.confirm(msjPago)) return;

        setProcesando(true);
        try {
            // --- NUEVO: PAYLOAD CON DATOS DE SUNAT ---
            const payload = {
                id: ticket.id,
                metodoPago: saldoFinal > 0 ? metodoPago : 'Sin Costo / Ya pagado',
                idUsuario: getIdUsuario(),
                tipoComprobante: tipoComprobante,
                incluyeIGV: incluyeIGV ? 1 : 0
            };

            const response = await fetch(API_CAJA, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(payload)
            });

            const result = await response.json();

            if (result.success) {
                alert("✅ " + result.message);
                setTicket({
                    ...ticket,
                    estado: 4,
                    saldo: 0,
                    costoTotal: totalFinal,
                    adelanto: totalFinal
                });
            } else {
                alert("❌ " + result.message);
            }
        } catch (error) {
            console.error("Error al procesar:", error);
            alert("Error de conexión al procesar la entrega.");
        } finally {
            setProcesando(false);
        }
    };

    const limpiar = () => {
        setTicket(null);
        setBusqueda("");
    };

    return (
        <div className="p-4 sm:p-6 bg-gray-50 dark:bg-gray-900 min-h-screen transition-colors duration-300">
            {/* CABECERA */}
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-6 sm:mb-8 gap-4">
                <div>
                    <h1 className="text-2xl sm:text-3xl font-bold text-gray-800 dark:text-white flex items-center gap-2">
                        <DollarSign className="w-8 h-8 text-green-600 dark:text-green-400" />
                        Caja y Facturación
                    </h1>
                    <p className="text-gray-500 dark:text-gray-400 text-sm mt-1">Finalizar servicio, emitir comprobante y entregar equipo</p>
                </div>
            </div>

            {/* BUSCADOR */}
            <div className="max-w-3xl mx-auto mb-8 sm:mb-10">
                <form onSubmit={buscarTicket} className="relative flex shadow-lg rounded-2xl overflow-hidden group focus-within:ring-4 focus-within:ring-indigo-500/20">
                    <div className="bg-white dark:bg-gray-800 p-4 sm:p-5 flex items-center justify-center border-r border-gray-100 dark:border-gray-700">
                        <Search className="text-gray-400 dark:text-gray-500 w-5 h-5 sm:w-6 sm:h-6" />
                    </div>
                    <input
                        type="text"
                        placeholder="Escanea o ingresa código de Ticket..."
                        className="w-full p-4 sm:p-5 outline-none text-lg sm:text-xl font-mono uppercase tracking-wide bg-white text-gray-700 placeholder-gray-400 dark:bg-gray-800 dark:text-gray-100 dark:placeholder-gray-600"
                        value={busqueda}
                        onChange={(e) => setBusqueda(e.target.value)}
                        autoFocus
                    />
                    <button type="submit" disabled={loading} className="bg-indigo-600 text-white px-6 sm:px-8 font-bold hover:bg-indigo-700 disabled:opacity-50 dark:bg-indigo-600 dark:hover:bg-indigo-500">
                        {loading ? '...' : 'BUSCAR'}
                    </button>
                </form>
            </div>

            {/* CONTENIDO PRINCIPAL */}
            {ticket ? (
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 max-w-6xl mx-auto animate-fade-in-up">

                    {/* COLUMNA IZQ: INFO (Sin cambios mayores, se mantiene tu diseño) */}
                    <div className="lg:col-span-2 space-y-6">
                        <div className="bg-white dark:bg-gray-800 p-5 sm:p-6 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 border-t-4 border-t-indigo-500">
                            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
                                <div>
                                    <h2 className="text-2xl sm:text-3xl font-bold text-gray-800 dark:text-white font-mono tracking-tight">{ticket.codigo}</h2>
                                    <span className="text-sm text-gray-400 dark:text-gray-500">ID Interno: {ticket.id}</span>
                                </div>
                                {ticket.estado === 4 ? (
                                    <span className="bg-gray-100 text-gray-700 px-4 py-1.5 rounded-full text-sm font-bold flex items-center gap-1.5 border border-gray-200 dark:bg-gray-800 dark:text-gray-300 dark:border-gray-700">
                                        <CheckCircle className="w-4 h-4" /> ENTREGADO
                                    </span>
                                ) : ticket.estado === 3 ? (
                                    <span className="bg-green-100 text-green-700 px-4 py-1.5 rounded-full text-sm font-bold flex items-center gap-1.5 border border-green-200 dark:bg-green-900/30 dark:text-green-300 dark:border-green-800">
                                        <CheckCircle className="w-4 h-4" /> LISTO PARA ENTREGA
                                    </span>
                                ) : (
                                    <span className="bg-yellow-100 text-yellow-700 px-4 py-1.5 rounded-full text-sm font-bold flex items-center gap-1.5 border border-yellow-200 dark:bg-yellow-900/30 dark:text-yellow-300 dark:border-yellow-800">
                                        <AlertCircle className="w-4 h-4" /> AÚN EN TALLER
                                    </span>
                                )}
                            </div>

                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-6">
                                <div className="flex items-center gap-4 p-4 rounded-xl bg-gray-50 border border-gray-100 dark:bg-gray-700/30 dark:border-gray-700">
                                    <div className="bg-blue-100 dark:bg-blue-900/50 p-3 rounded-full text-blue-600 dark:text-blue-300"><User className="w-6 h-6" /></div>
                                    <div className="overflow-hidden">
                                        <p className="text-xs text-gray-500 dark:text-gray-400 uppercase font-bold tracking-wider">Cliente</p>
                                        <p className="font-bold text-gray-900 dark:text-gray-100 text-base sm:text-lg truncate">{ticket.cliente}</p>
                                    </div>
                                </div>
                                <div className="flex items-center gap-4 p-4 rounded-xl bg-gray-50 border border-gray-100 dark:bg-gray-700/30 dark:border-gray-700">
                                    <div className="bg-purple-100 dark:bg-purple-900/50 p-3 rounded-full text-purple-600 dark:text-purple-300"><Smartphone className="w-6 h-6" /></div>
                                    <div className="overflow-hidden">
                                        <p className="text-xs text-gray-500 dark:text-gray-400 uppercase font-bold tracking-wider">Equipo</p>
                                        <p className="font-bold text-gray-900 dark:text-gray-100 text-base sm:text-lg truncate">{ticket.equipo}</p>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* COLUMNA DERECHA: CAJA / FINANZAS */}
                    <div className="lg:col-span-1">
                        <div className="bg-white dark:bg-gray-800 p-5 sm:p-6 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 sticky top-6">

                            <h3 className="text-lg font-bold text-gray-800 dark:text-white mb-6 flex items-center gap-2">
                                <DollarSign className="w-5 h-5 text-green-600 dark:text-green-400" />
                                Resumen de Pago
                            </h3>

                            {/* --- NUEVO: SELECTOR DE COMPROBANTE SUNAT --- */}
                            {ticket.estado !== 4 && (
                                <div className="mb-6 space-y-3 border-b border-gray-100 dark:border-gray-700 pb-5">
                                    <label className="block text-sm font-bold text-gray-700 dark:text-gray-300 flex items-center gap-2">
                                        <FileText className="w-4 h-4 text-indigo-500" />
                                        Documento a Emitir
                                    </label>
                                    <select
                                        value={tipoComprobante}
                                        onChange={(e) => setTipoComprobante(e.target.value)}
                                        className="w-full p-2.5 bg-gray-50 border border-gray-300 text-gray-900 rounded-lg focus:ring-indigo-500 focus:border-indigo-500 block dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                                    >
                                        <option value="00">Ticket de Control Interno</option>
                                        <option value="03">Boleta Electrónica (SUNAT)</option>
                                        <option value="01">Factura Electrónica (SUNAT)</option>
                                    </select>

                                    {/* --- NUEVO: SWITCH DE IGV --- */}
                                    {tipoComprobante !== "00" && (
                                        <div className="mt-3 bg-blue-50 dark:bg-blue-900/20 p-3 rounded-lg border border-blue-100 dark:border-blue-800/50">
                                            <div className="flex items-start gap-2">
                                                <input
                                                    type="checkbox"
                                                    id="igvCheck"
                                                    checked={incluyeIGV}
                                                    onChange={(e) => setIncluyeIGV(e.target.checked)}
                                                    className="mt-1 text-blue-600 rounded focus:ring-blue-500 dark:bg-gray-700 dark:border-gray-600"
                                                />
                                                <div className="flex-1">
                                                    <label htmlFor="igvCheck" className="text-sm font-medium text-gray-800 dark:text-gray-200 cursor-pointer">
                                                        El precio acordado YA incluye IGV
                                                    </label>
                                                    {!incluyeIGV && (
                                                        <p className="text-xs text-blue-600 dark:text-blue-400 mt-1 font-bold">
                                                            + S/ {extraIGV.toFixed(2)} se sumarán al total.
                                                        </p>
                                                    )}
                                                </div>
                                            </div>
                                        </div>
                                    )}
                                </div>
                            )}

                            {/* RESUMEN DE COSTOS DINÁMICO */}
                            <div className="space-y-4 mb-8">
                                <div className="flex justify-between text-gray-600 dark:text-gray-400 text-sm sm:text-base">
                                    <span>Costo Total {extraIGV > 0 && '(+ IGV)'}</span>
                                    <span className="font-medium">S/ {totalFinal.toFixed(2)}</span>
                                </div>
                                <div className="flex justify-between text-gray-600 dark:text-gray-400 text-sm sm:text-base">
                                    <span>Adelanto / A cuenta</span>
                                    <span className="font-medium text-red-500 dark:text-red-400">- S/ {ticket.adelanto.toFixed(2)}</span>
                                </div>
                                <div className="border-t border-dashed border-gray-200 dark:border-gray-600 pt-4 flex justify-between items-center">
                                    <span className="font-bold text-gray-800 dark:text-gray-200 text-lg">SALDO PENDIENTE</span>
                                    <span className={`font-black text-2xl sm:text-3xl ${saldoFinal > 0 ? 'text-red-600 dark:text-red-400' : 'text-green-600 dark:text-green-400'}`}>
                                        S/ {saldoFinal.toFixed(2)}
                                    </span>
                                </div>
                            </div>

                            {/* SELECTOR DE PAGO */}
                            {ticket.estado !== 4 && saldoFinal > 0 && (
                                <div className="mb-8 space-y-3">
                                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">Método de Pago</label>
                                    <div className="grid grid-cols-3 gap-2">
                                        {['Efectivo', 'Yape / Plin', 'Tarjeta'].map((metodo) => (
                                            <button
                                                key={metodo}
                                                type="button"
                                                onClick={() => setMetodoPago(metodo)}
                                                className={`py-2 px-1 rounded-lg border text-xs sm:text-sm font-medium transition-all ${metodoPago === metodo ? 'bg-indigo-600 text-white border-indigo-600 shadow-md' : 'bg-white text-gray-600 hover:bg-gray-50 dark:bg-gray-700 dark:text-gray-300 border-gray-200 dark:border-gray-600'}`}
                                            >
                                                {metodo.replace(' / Plin', '')}
                                            </button>
                                        ))}
                                    </div>
                                </div>
                            )}

                            {/* BOTONES */}
                            <div className="space-y-3">
                                {ticket.estado !== 4 && (
                                    <button
                                        onClick={procesarEntrega}
                                        disabled={procesando}
                                        className="w-full bg-green-600 hover:bg-green-700 text-white py-4 rounded-xl font-bold text-base sm:text-lg shadow-lg flex items-center justify-center gap-2 transition-transform active:scale-95 disabled:opacity-70"
                                    >
                                        <PackageCheck className="w-6 h-6" />
                                        {procesando ? 'PROCESANDO...' : (saldoFinal > 0 ? 'COBRAR Y ENTREGAR' : 'ENTREGAR EQUIPO')}
                                    </button>
                                )}

                                <button
                                    onClick={() => window.open(`${TICKET_IMPRESION_URL}?ticket=${ticket.codigo}`, '_blank')}
                                    className="w-full bg-white border border-gray-300 text-gray-700 py-3 rounded-xl font-medium flex items-center justify-center gap-2 hover:bg-gray-50 dark:bg-gray-700 dark:text-white dark:border-gray-600"
                                >
                                    <Printer className="w-5 h-5" />
                                    Imprimir Comprobante
                                </button>

                                <button onClick={limpiar} className="w-full text-gray-400 hover:text-gray-600 py-2 text-sm underline mt-2">
                                    Buscar otro ticket
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            ) : (
                <div className="flex flex-col items-center justify-center mt-12 sm:mt-24 opacity-60 px-4 text-center">
                    <div className="bg-gray-200 dark:bg-gray-800 p-6 sm:p-8 rounded-full mb-6">
                        <PackageCheck className="w-16 h-16 sm:w-20 sm:h-20 text-gray-400 dark:text-gray-500" />
                    </div>
                    <p className="text-lg sm:text-xl text-gray-500 font-medium">Escanea o ingresa un código de ticket para comenzar</p>
                </div>
            )}
        </div>
    );
}