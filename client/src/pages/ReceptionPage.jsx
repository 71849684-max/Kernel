import { useState, useEffect, useRef } from 'react';
import html2canvas from 'html2canvas';
import {
    Save, Monitor, User, Briefcase, Search, DollarSign,
    Lock, Calculator, CheckSquare, ChevronDown, X, Loader2, AlertCircle,
    Printer, FileText, PlusCircle, Send
} from 'lucide-react';

const API_BASE = 'http://localhost:8000';

const ReceptionPage = () => {
    // --- ESTADOS ---
    const [loading, setLoading] = useState(true);
    const [guardando, setGuardando] = useState(false);
    // Datos maestros
    const [clientes, setClientes] = useState([]);
    const [personal, setPersonal] = useState([]);
    const [tipos, setTipos] = useState([]);
    const [marcas, setMarcas] = useState([]);
    const [accesoriosCatalog, setAccesoriosCatalog] = useState([]);

    // Formulario
    const [form, setForm] = useState({
        idCliente: '',
        clienteNombre: '',
        idPersonal: '',
        idTipoEquipo: '',
        idMarca: '',
        modelo: '',
        serie: '',
        problema: '',
        observaciones: '',
        fechaEstimada: '',
        costoEstimado: '',
        adelanto: '',
        contrasena: '',
        prioridad: 'Normal'
    });

    // Estados de UI
    const [seleccionAccesorios, setSeleccionAccesorios] = useState({});
    const [intentadoGuardar, setIntentadoGuardar] = useState(false);
    const [busquedaCliente, setBusquedaCliente] = useState('');
    const [mostrarSugerencias, setMostrarSugerencias] = useState(false);

    // --- NUEVOS ESTADOS PARA POST-GUARDADO ---
    const [ordenGenerada, setOrdenGenerada] = useState(null);
    const [mostrarMenuImpresion, setMostrarMenuImpresion] = useState(false);

    const wrapperRef = useRef(null);
    const menuImpresionRef = useRef(null);

    // --- EFECTOS ---
    useEffect(() => {
        cargarCatalogos();

        function handleClickOutside(event) {
            if (wrapperRef.current && !wrapperRef.current.contains(event.target)) {
                setMostrarSugerencias(false);
            }
            if (menuImpresionRef.current && !menuImpresionRef.current.contains(event.target)) {
                setMostrarMenuImpresion(false);
            }
        }
        document.addEventListener("mousedown", handleClickOutside);
        return () => document.removeEventListener("mousedown", handleClickOutside);
    }, []);

    const cargarCatalogos = async () => {
        setLoading(true);
        try {
            const resCat = await fetch(`${API_BASE}/api_recepciones.php?op=catalogos`);
            const dataCat = await resCat.json();

            const resCli = await fetch(`${API_BASE}/api_clientes.php`);
            const dataCli = await resCli.json();

            const resPer = await fetch(`${API_BASE}/api_personal.php`);
            const dataPer = await resPer.json();

            if (dataCat.success) {
                setTipos(dataCat.data.tipos);
                setMarcas(dataCat.data.marcas);
                setAccesoriosCatalog(dataCat.data.accesorios);
            }
            if (dataCli.success) setClientes(dataCli.data);
            if (dataPer.success) setPersonal(dataPer.data);

        } catch (error) {
            console.error(error);
        } finally {
            setLoading(false);
        }
    };

    // --- MANEJADORES ---
    const handleChange = (e) => {
        setForm({ ...form, [e.target.name]: e.target.value });
    };

    const clientesFiltrados = clientes.filter(c => {
        const texto = busquedaCliente.toLowerCase();
        const nombre = c.razon_social ? c.razon_social : `${c.cliNombres} ${c.cliApellidos}`;
        const doc = c.Documento || '';
        return nombre.toLowerCase().includes(texto) || doc.includes(texto);
    });

    const seleccionarCliente = (cliente) => {
        const nombreDisplay = cliente.razon_social || `${cliente.cliNombres} ${cliente.cliApellidos}`;
        setForm({ ...form, idCliente: cliente.ID_CLIENTE, clienteNombre: nombreDisplay });
        setBusquedaCliente(nombreDisplay);
        setMostrarSugerencias(false);
    };

    const limpiarCliente = () => {
        setForm({ ...form, idCliente: '', clienteNombre: '' });
        setBusquedaCliente('');
        setMostrarSugerencias(true);
    };

    const handleAccesorio = (id, tipo, valor) => {
        setSeleccionAccesorios(prev => ({
            ...prev,
            [id]: { ...prev[id], [tipo]: valor }
        }));
    };

    // --- GUARDAR RECEPCIÓN ---
    const handleSubmit = async (e) => {
        e.preventDefault();
        setIntentadoGuardar(true);

        if (!form.idCliente || !form.idPersonal || !form.idTipoEquipo || !form.idMarca || !form.problema) {
            alert("⚠️ Por favor complete los campos obligatorios marcados en rojo.");
            return;
        }

        setGuardando(true);

        const accesoriosEnviar = Object.entries(seleccionAccesorios)
            .filter(([_, val]) => val.checked)
            .map(([id, val]) => ({
                id: id,
                observacion: val.obs || 'Estado estándar'
            }));

        const usuarioSesion = JSON.parse(localStorage.getItem('usuario')) || { id: 1 };

        const payload = {
            ...form,
            idUsuario: usuarioSesion.id || 1,
            accesoriosSeleccionados: accesoriosEnviar
        };

        try {
            const res = await fetch(`${API_BASE}/api_recepciones.php`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(payload)
            });
            const data = await res.json();

            if (data.success) {

                const clienteActual = clientes.find(c => c.ID_CLIENTE === form.idCliente);
                const telefonoCliente = clienteActual
                    ? (clienteActual.cliTelefono || clienteActual.Telefono || clienteActual.Celular || '')
                    : '';
                const ticketLimpio = data.message.replace('Recepción registrada. Ticket: ', '').trim();

                setOrdenGenerada({
                    ticket: ticketLimpio,
                    telefono: telefonoCliente,
                    cliente: form.clienteNombre
                });

                alert("✅ " + data.message);
            } else {
                alert("❌ Error: " + data.message);
            }
        } catch (error) {
            alert("Error de conexión con el servidor.");
        } finally {
            setGuardando(false);
        }
    };

    // --- NUEVAS FUNCIONES DE ACCIÓN ---

    const handleNuevaRecepcion = () => {
        setForm({
            idCliente: '', clienteNombre: '', idPersonal: '', idTipoEquipo: '', idMarca: '',
            modelo: '', serie: '', problema: '', observaciones: '', fechaEstimada: '',
            costoEstimado: '', adelanto: '', contrasena: '', prioridad: 'Normal'
        });
        setSeleccionAccesorios({});
        setBusquedaCliente('');
        setIntentadoGuardar(false);
        setOrdenGenerada(null); // Volver al inicio
        setMostrarMenuImpresion(false);
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    const handleImprimir = (tipo) => {
        const ticket = ordenGenerada.ticket;
        let url = '';

        if (tipo === 'pdf') {
            url = `${API_BASE}/reportes/imprimir_recepcion_pdf.php?ticket=${ticket}`;
        } else if (tipo === 'ticket') {
            url = `${API_BASE}/reportes/imprimir_recepcion_ticket.php?ticket=${ticket}`;
        }

        window.open(url, '_blank');
        setMostrarMenuImpresion(false);
    };
    const handleWhatsAppImagen = async (e) => {
        e.preventDefault();
        e.stopPropagation();

        if (!ordenGenerada.telefono) {
            alert("El cliente no tiene número de celular registrado.");
            return;
        }

        try {
            const ticketUrl = `${API_BASE}/reportes/imprimir_recepcion_ticket.php?ticket=${ordenGenerada.ticket}`;
            const response = await fetch(ticketUrl);
            if (!response.ok) throw new Error("No se pudo cargar el ticket PHP");

            let htmlContent = await response.text();
            htmlContent = htmlContent.replace(/body\s*\{/g, '.ticket-capture {');
            const container = document.createElement('div');
            container.innerHTML = htmlContent;
            container.className = 'ticket-capture';
            container.style.position = 'absolute';
            container.style.left = '-9999px';
            container.style.top = '0';
            container.style.width = '74mm'; // Mismo ancho que tu PHP
            container.style.background = 'white';
            container.style.padding = '2mm'; // Mismo padding que tu PHP

            document.body.appendChild(container);
            await new Promise(resolve => setTimeout(resolve, 100));
            const canvas = await html2canvas(container, {
                scale: 2, // Mejor calidad
                backgroundColor: "#ffffff",
                useCORS: true
            });
            document.body.removeChild(container);
            const texto = `Hola *${ordenGenerada.cliente}*, le enviamos su constancia de recepción (Ticket: ${ordenGenerada.ticket}). Adjunto encontrará el detalle:`;
            const urlWhatsApp = `https://wa.me/${ordenGenerada.telefono}?text=${encodeURIComponent(texto)}`;

            canvas.toBlob(async (blob) => {
                if (!blob) return;
                try {
                    const item = new ClipboardItem({ "image/png": blob });
                    await navigator.clipboard.write([item]);
                    alert("✅ IMAGEN DEL TICKET PHP COPIADA.\nPegue (Ctrl+V) en WhatsApp.");
                    window.open(urlWhatsApp, '_blank');
                } catch (err) {
                    console.log("Descargando imagen...", err);
                    const link = document.createElement('a');
                    link.href = canvas.toDataURL("image/png");
                    link.download = `Ticket-${ordenGenerada.ticket}.png`;
                    link.click();
                    alert("Imagen descargada. Adjúntela manualmente.");
                    window.open(urlWhatsApp, '_blank');
                }
            });

        } catch (error) {
            console.error("Error generando imagen desde PHP:", error);
            alert("Error al generar la imagen del ticket.");
        }
    };

    const errorClass = (campo) => {
        return (intentadoGuardar && !form[campo])
            ? "border-red-500 ring-1 ring-red-500 bg-red-50 focus:border-red-500"
            : "border-gray-200 focus:border-blue-500 focus:ring-2 focus:ring-blue-100";
    };

    const saldo = (parseFloat(form.costoEstimado) || 0) - (parseFloat(form.adelanto) || 0);

    if (loading) return <div className="flex justify-center items-center h-64"><Loader2 className="animate-spin text-blue-600" size={40} /></div>;

    return (
        <div className="max-w-7xl mx-auto px-4 pb-12 font-sans">
            <div className="flex items-center justify-between mb-8 mt-4">
                <div>
                    <h1 className="text-3xl font-bold text-gray-800 dark:text-white flex items-center gap-3">
                        <Monitor className="text-blue-600" size={32} />
                        {ordenGenerada ? `Recepción Exitosa: ${ordenGenerada.ticket}` : 'Nueva Recepción'}
                    </h1>
                    <p className="text-gray-500 dark:text-gray-400 mt-1">
                        {ordenGenerada ? 'Seleccione una acción a continuación.' : 'Ingreso de equipos al taller.'}
                    </p>
                </div>
            </div>

            {/* Formulario con clase condicional para desactivarlo visualmente */}
            <form onSubmit={handleSubmit} className={`grid grid-cols-1 lg:grid-cols-12 gap-8 ${ordenGenerada ? ' pointer-events-none' : ''}`}>

                <div className="lg:col-span-8 space-y-6">
                    <div className="bg-white dark:bg-[#111] p-6 rounded-xl shadow-sm border border-gray-200 dark:border-white/10">
                        <h3 className="font-bold text-gray-700 dark:text-white mb-4 flex items-center gap-2 border-b pb-2 dark:border-white/10">
                            <User size={20} className="text-gray-400"/> Información de Contacto
                        </h3>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div className="relative" ref={wrapperRef}>
                                <label className="text-sm font-bold text-gray-600 dark:text-gray-400 mb-1 block">
                                    Cliente <span className="text-red-500">*</span>
                                </label>

                                {form.idCliente ? (
                                    <div className="flex items-center justify-between p-3 rounded-lg border bg-blue-50 border-blue-200 dark:bg-blue-900/20 dark:border-blue-800">
                                        <div className="flex items-center gap-3">
                                            <div className="bg-blue-600 text-white w-8 h-8 rounded-full flex items-center justify-center font-bold">
                                                {form.clienteNombre.charAt(0)}
                                            </div>
                                            <span className="font-medium text-blue-900 dark:text-blue-300">{form.clienteNombre}</span>
                                        </div>
                                        <button type="button" onClick={limpiarCliente} className="text-gray-400 hover:text-red-500 p-1">
                                            <X size={20}/>
                                        </button>
                                    </div>
                                ) : (
                                    <div className="relative">
                                        <Search className="absolute left-3 top-3 text-gray-400" size={18}/>
                                        <input
                                            type="text"
                                            className={`w-full p-3 pl-10 rounded-lg border outline-none transition-all dark:bg-black/50 dark:text-white ${errorClass('idCliente')}`}
                                            placeholder="Buscar cliente..."
                                            value={busquedaCliente}
                                            onChange={(e) => { setBusquedaCliente(e.target.value); setMostrarSugerencias(true); }}
                                            onFocus={() => setMostrarSugerencias(true)}
                                        />

                                        {mostrarSugerencias && busquedaCliente && (
                                            <div className="absolute z-10 w-full mt-1 bg-white dark:bg-[#18181b] border border-gray-200 dark:border-white/10 rounded-lg shadow-xl max-h-60 overflow-y-auto">
                                                {clientesFiltrados.length > 0 ? clientesFiltrados.map(c => (
                                                    <div
                                                        key={c.ID_CLIENTE}
                                                        onClick={() => seleccionarCliente(c)}
                                                        className="p-3 hover:bg-blue-50 dark:hover:bg-white/10 cursor-pointer border-b border-gray-50 dark:border-white/5 last:border-0"
                                                    >
                                                        <p className="font-bold text-gray-800 dark:text-white text-sm">
                                                            {c.razon_social || `${c.cliNombres} ${c.cliApellidos}`}
                                                        </p>
                                                        <p className="text-xs text-gray-500 dark:text-gray-400">Doc: {c.Documento || 'N/A'}</p>
                                                    </div>
                                                )) : (
                                                    <div className="p-4 text-center text-gray-400 text-sm">No encontrado.</div>
                                                )}
                                            </div>
                                        )}
                                    </div>
                                )}
                            </div>

                            <div>
                                <label className="text-sm font-bold text-gray-600 dark:text-gray-400 mb-1 block">
                                    Técnico Asignado <span className="text-red-500">*</span>
                                </label>
                                <div className="relative">
                                    <select
                                        name="idPersonal"
                                        value={form.idPersonal}
                                        onChange={handleChange}
                                        className={`w-full p-3 bg-white dark:bg-black/50 border rounded-lg appearance-none outline-none dark:text-white ${errorClass('idPersonal')}`}
                                    >
                                        <option value="">Seleccione...</option>
                                        {personal.map(p => (
                                            <option key={p.ID_EMPLEADO} value={p.ID_EMPLEADO}>
                                                {p.empNombres} {p.empApellidos}
                                            </option>
                                        ))}
                                    </select>
                                    <ChevronDown className="absolute right-3 top-3.5 text-gray-400 pointer-events-none" size={16}/>
                                </div>
                            </div>
                        </div>
                    </div>

                    <div className="bg-white dark:bg-[#111] p-6 rounded-xl shadow-sm border border-gray-200 dark:border-white/10">
                        <h3 className="font-bold text-gray-700 dark:text-white mb-4 flex items-center gap-2 border-b pb-2 dark:border-white/10">
                            <Briefcase size={20} className="text-gray-400"/> Datos del Equipo
                        </h3>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-4">
                            <div>
                                <label className="text-xs font-bold text-gray-500 dark:text-gray-400 uppercase mb-1 block">Tipo <span className="text-red-500">*</span></label>
                                <div className="relative">
                                    <select name="idTipoEquipo" value={form.idTipoEquipo} onChange={handleChange} className={`w-full p-2.5 bg-gray-50 dark:bg-black/50 border rounded-lg outline-none dark:text-white appearance-none ${errorClass('idTipoEquipo')}`}>
                                        <option value="">Seleccione...</option>
                                        {tipos.map(t => <option key={t.id} value={t.id}>{t.nombre}</option>)}
                                    </select>
                                    <ChevronDown className="absolute right-3 top-3 text-gray-400 pointer-events-none" size={14}/>
                                </div>
                            </div>
                            <div>
                                <label className="text-xs font-bold text-gray-500 dark:text-gray-400 uppercase mb-1 block">Marca <span className="text-red-500">*</span></label>
                                <div className="relative">
                                    <select name="idMarca" value={form.idMarca} onChange={handleChange} className={`w-full p-2.5 bg-gray-50 dark:bg-black/50 border rounded-lg outline-none dark:text-white appearance-none ${errorClass('idMarca')}`}>
                                        <option value="">Seleccione...</option>
                                        {marcas.map(m => <option key={m.id} value={m.id}>{m.nombre}</option>)}
                                    </select>
                                    <ChevronDown className="absolute right-3 top-3 text-gray-400 pointer-events-none" size={14}/>
                                </div>
                            </div>
                            <div>
                                <label className="text-xs font-bold text-gray-500 dark:text-gray-400 uppercase mb-1 block">Modelo</label>
                                <input name="modelo" value={form.modelo} onChange={handleChange} className="w-full p-2.5 border border-gray-300 dark:border-white/20 rounded-lg outline-none focus:border-blue-500 dark:bg-black/50 dark:text-white" />
                            </div>
                            <div>
                                <label className="text-xs font-bold text-gray-500 dark:text-gray-400 uppercase mb-1 block">Serie / IMEI</label>
                                <input name="serie" value={form.serie} onChange={handleChange} className="w-full p-2.5 border border-gray-300 dark:border-white/20 rounded-lg outline-none focus:border-blue-500 dark:bg-black/50 dark:text-white" />
                            </div>
                        </div>

                        <div className="space-y-4">
                            <div>
                                <label className="text-xs font-bold text-gray-500 dark:text-gray-400 uppercase mb-1 block flex items-center gap-1">
                                    <Lock size={12}/> Contraseña
                                </label>
                                <input name="contrasena" value={form.contrasena} onChange={handleChange} className="w-full p-2.5 border-2 border-blue-100 rounded-lg bg-blue-50/50 dark:bg-blue-900/10 dark:border-blue-500/30 outline-none focus:border-blue-500 dark:text-white" />
                            </div>
                            <div>
                                <label className="text-xs font-bold text-red-500 uppercase mb-1 block flex items-center gap-1">
                                    <AlertCircle size={12}/> Falla Reportada <span className="text-red-500">*</span>
                                </label>
                                <textarea name="problema" rows="2" value={form.problema} onChange={handleChange} className={`w-full p-3 border rounded-lg outline-none dark:bg-black/50 dark:text-white ${errorClass('problema')}`}></textarea>
                            </div>
                            <div>
                                <label className="text-xs font-bold text-gray-500 dark:text-gray-400 uppercase mb-1 block flex items-center gap-1">
                                    <AlertCircle size={12}/> Observaciones / Estado Físico
                                </label>
                                <textarea
                                    name="observaciones"
                                    rows="2"
                                    value={form.observaciones}
                                    onChange={handleChange}
                                    placeholder="Ej: Rayones en tapa, falta tornillo..."
                                    className="w-full p-3 border border-gray-200 focus:border-blue-500 rounded-lg outline-none dark:bg-black/50 dark:text-white"
                                ></textarea>
                            </div>
                        </div>
                    </div>

                    <div className="bg-white dark:bg-[#111] p-6 rounded-xl shadow-sm border border-gray-200 dark:border-white/10">
                        <h3 className="font-bold text-gray-700 dark:text-white mb-4 flex items-center gap-2 border-b pb-2 dark:border-white/10">
                            <CheckSquare size={20} className="text-gray-400"/> Checklist Accesorios
                        </h3>
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                            {accesoriosCatalog.map(acc => {
                                const isChecked = seleccionAccesorios[acc.id]?.checked || false;
                                return (
                                    <div key={acc.id} className={`p-2 rounded-lg border transition-all ${isChecked ? 'bg-blue-50 border-blue-300 shadow-sm dark:bg-blue-900/20 dark:border-blue-700' : 'bg-gray-50 border-transparent hover:bg-gray-100 dark:bg-white/5 dark:hover:bg-white/10'}`}>
                                        <div className="flex items-center gap-2 mb-1">
                                            <input
                                                type="checkbox"
                                                className="w-4 h-4 text-blue-600 rounded focus:ring-blue-500 cursor-pointer"
                                                checked={isChecked}
                                                onChange={(e) => handleAccesorio(acc.id, 'checked', e.target.checked)}
                                            />
                                            <span className="text-sm font-medium text-gray-700 dark:text-gray-300 cursor-pointer select-none" onClick={() => handleAccesorio(acc.id, 'checked', !isChecked)}>{acc.nombre}</span>
                                        </div>
                                        {isChecked && (
                                            <input
                                                type="text"
                                                className="w-full text-xs p-1 border rounded bg-white dark:bg-black/50 dark:text-white dark:border-white/20"
                                                placeholder="Estado?"
                                                value={seleccionAccesorios[acc.id]?.obs || ''}
                                                onChange={(e) => handleAccesorio(acc.id, 'obs', e.target.value)}
                                            />
                                        )}
                                    </div>
                                )
                            })}
                        </div>
                    </div>
                </div>

                {/* --- COLUMNA DERECHA (Costos y Botones de Acción) --- */}
                <div className="lg:col-span-4 space-y-6">
                    <div className="bg-white dark:bg-[#111] p-6 rounded-xl shadow-sm border border-gray-200 dark:border-white/10 sticky top-4">
                        <h3 className="font-bold text-gray-700 dark:text-white mb-6 flex items-center gap-2">
                            <DollarSign size={20} className="text-green-600"/> Costos y Tiempos
                        </h3>

                        <div className="space-y-5">
                            <div>
                                <label className="text-xs font-bold text-gray-500 dark:text-gray-400 block mb-1">COSTO ESTIMADO</label>
                                <div className="relative">
                                    <span className="absolute left-3 top-2.5 text-gray-400 font-bold">S/</span>
                                    <input
                                        type="number"
                                        name="costoEstimado"
                                        step="0.01"
                                        value={form.costoEstimado}
                                        onChange={handleChange}
                                        className="w-full pl-8 p-2 border border-gray-300 dark:border-white/20 rounded-lg font-bold text-gray-800 dark:text-white outline-none focus:border-green-500 dark:bg-black/50"
                                        placeholder="0.00"
                                    />
                                </div>
                            </div>

                            <div>
                                <label className="text-xs font-bold text-gray-500 dark:text-gray-400 block mb-1">ADELANTO</label>
                                <div className="relative">
                                    <span className="absolute left-3 top-2.5 text-gray-400 font-bold">S/</span>
                                    <input
                                        type="number"
                                        name="adelanto"
                                        step="0.01"
                                        value={form.adelanto}
                                        onChange={handleChange}
                                        className="w-full pl-8 p-2 border border-gray-300 dark:border-white/20 rounded-lg font-bold text-green-600 outline-none focus:border-green-500 dark:bg-black/50"
                                        placeholder="0.00"
                                    />
                                </div>
                            </div>

                            <div className="bg-gray-50 dark:bg-white/5 p-4 rounded-lg border border-gray-200 dark:border-white/10">
                                <div className="flex justify-between items-center">
                                    <span className="text-sm font-bold text-gray-500 dark:text-gray-400 flex gap-2 items-center"><Calculator size={16}/> SALDO:</span>
                                    <span className={`text-2xl font-bold font-mono ${saldo > 0 ? 'text-red-500' : 'text-gray-400'}`}>
                                        S/ {saldo.toFixed(2)}
                                    </span>
                                </div>
                            </div>

                            <hr className="border-gray-100 dark:border-white/10"/>

                            <div>
                                <label className="text-xs font-bold text-gray-500 dark:text-gray-400 block mb-1">FECHA ENTREGA</label>
                                <input
                                    type="datetime-local"
                                    name="fechaEstimada"
                                    value={form.fechaEstimada}
                                    onChange={handleChange}
                                    className="w-full p-2 border border-gray-200 dark:border-white/20 rounded-lg outline-none focus:border-blue-500 text-sm dark:bg-black/50 dark:text-white"
                                />
                            </div>

                            <div>
                                <label className="text-xs font-bold text-gray-500 dark:text-gray-400 block mb-1">PRIORIDAD</label>
                                <div className="flex gap-2">
                                    {['Normal', 'Alta', 'Urgente'].map(prio => (
                                        <button
                                            key={prio}
                                            type="button"
                                            onClick={() => setForm({...form, prioridad: prio})}
                                            className={`flex-1 py-2 text-xs font-bold rounded-lg border transition-all
                                                ${form.prioridad === prio
                                                ? (prio === 'Urgente' ? 'bg-red-100 text-red-700 border-red-300' : 'bg-blue-600 text-white border-blue-600')
                                                : 'bg-white dark:bg-transparent text-gray-500 dark:text-gray-400 border-gray-200 dark:border-white/20 hover:bg-gray-50 dark:hover:bg-white/5'
                                            }`}
                                        >
                                            {prio}
                                        </button>
                                    ))}
                                </div>
                            </div>

                            {/* --- ÁREA DE BOTONES (Lógica de Post-Guardado) --- */}

                            {!ordenGenerada ? (
                                // MODO INICIAL: Botón Generar
                                <button
                                    type="submit"
                                    disabled={guardando}
                                    className={`w-full py-4 rounded-xl font-bold shadow-lg text-white flex justify-center items-center gap-2 transition-all transform hover:scale-[1.02] active:scale-95
                                        ${guardando ? 'bg-gray-400 cursor-not-allowed' : 'bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800'}
                                    `}
                                >
                                    {guardando ? <Loader2 className="animate-spin"/> : <Save size={20} />}
                                    {guardando ? 'Procesando...' : 'GENERAR ORDEN'}
                                </button>
                            ) : (
                                // MODO ÉXITO: Botones de Imprimir y Nuevo (Habilitamos eventos de puntero aquí)
                                <div className="space-y-3 pointer-events-auto">

                                    <div className="p-3 bg-green-50 border border-green-200 rounded-lg text-center mb-2">
                                        <p className="text-green-700 font-bold text-sm">¡Orden {ordenGenerada.ticket} Creada!</p>
                                    </div>

                                    {/* Botón Imprimir con Menú */}
                                    <div className="flex gap-2 relative" ref={menuImpresionRef}>
                                        <button
                                            type="button"
                                            onClick={() => setMostrarMenuImpresion(!mostrarMenuImpresion)}
                                            className="flex-1 py-3 bg-gray-800 text-white rounded-xl font-bold hover:bg-gray-900 flex justify-center items-center gap-2 shadow-md transition-all"
                                        >
                                            <Printer size={18} /> IMPRIMIR
                                        </button>

                                        {/* Dropdown Menu */}
                                        {mostrarMenuImpresion && (
                                            <div className="absolute bottom-14 left-0 w-full bg-white dark:bg-[#18181b] border border-gray-200 dark:border-white/10 rounded-xl shadow-xl overflow-hidden z-20 flex flex-col animate-in slide-in-from-bottom-2">
                                                <button type="button" onClick={() => handleImprimir('pdf')} className="p-3 text-left hover:bg-blue-50 dark:hover:bg-white/10 flex items-center gap-3 text-gray-700 dark:text-gray-200 border-b dark:border-white/5">
                                                    <FileText size={16} className="text-red-500"/> PDF (A4)
                                                </button>
                                                <button type="button" onClick={() => handleImprimir('ticket')} className="p-3 text-left hover:bg-blue-50 dark:hover:bg-white/10 flex items-center gap-3 text-gray-700 dark:text-gray-200 border-b dark:border-white/5">
                                                    <Printer size={16} className="text-blue-500"/> Ticket (80mm)
                                                </button>
                                                <button type="button" onClick={(e) => handleWhatsAppImagen(e)}
                                                        className="flex flex-col items-center justify-center p-4 bg-green-50 rounded-lg hover:bg-green-100 border border-green-200 transition-colors"
                                                >
                                                    <img
                                                        src="https://upload.wikimedia.org/wikipedia/commons/6/6b/WhatsApp.svg"
                                                        alt="WhatsApp Logo"
                                                        className="w-10 h-10 mb-2"
                                                    />
                                                    <span className="text-sm font-medium text-green-700">Enviar Ticket</span>
                                                </button>
                                            </div>
                                        )}
                                    </div>

                                    {/* Botón Nueva Recepción */}
                                    <button
                                        type="button"
                                        onClick={handleNuevaRecepcion}
                                        className="w-full py-3 bg-blue-100 text-blue-700 border border-blue-200 rounded-xl font-bold hover:bg-blue-200 flex justify-center items-center gap-2 shadow-sm transition-all"
                                    >
                                        <PlusCircle size={18} /> NUEVA RECEPCIÓN
                                    </button>
                                </div>
                            )}

                        </div>
                    </div>
                </div>
            </form>
        </div>
    );
};

export default ReceptionPage;