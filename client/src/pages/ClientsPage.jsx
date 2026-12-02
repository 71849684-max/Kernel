import { useState, useEffect } from 'react';
import { User, Building2, Save, X, Phone, Mail, Edit, Trash2, Search, Loader2, ChevronLeft, ChevronRight } from 'lucide-react';
import { apiUrl } from '../config/api';

// URL DE TU API PHP
const API_URL = apiUrl('/api_clientes.php');

const ClientsPage = () => {
    // --- ESTADOS DE DATOS ---
    const [clientes, setClientes] = useState([]);
    const [modalAbierto, setModalAbierto] = useState(false);
    const [modoEdicion, setModoEdicion] = useState(false);
    const [tipoCliente, setTipoCliente] = useState('natural'); // 'natural' | 'empresa'
    const [buscandoAPI, setBuscandoAPI] = useState(false); // Spinner del botón lupa

    // --- ESTADOS DE PAGINACIÓN Y FILTRO ---
    const [terminoBusqueda, setTerminoBusqueda] = useState('');
    const [paginaActual, setPaginaActual] = useState(1);
    const itemsPorPagina = 10;

    // --- ESTADO DEL FORMULARIO ---
    const [form, setForm] = useState({
        idCliente: '', documento: '', nombres: '', apellidos: '', razonSocial: '',
        telefono: '', email: '', direccion: ''
    });

    // Cargar datos al iniciar
    useEffect(() => { cargarClientes(); }, []);

    const cargarClientes = async () => {
        try {
            const res = await fetch(API_URL);
            const data = await res.json();
            if(data.success) setClientes(data.data);
            else console.error(data.message);
        } catch (error) { console.error("Error cargando clientes:", error); }
    };
    const clientesFiltrados = clientes.filter(c => {
        const texto = terminoBusqueda.toLowerCase();
        return (
            (c.Nombre && c.Nombre.toLowerCase().includes(texto)) ||
            (c.Documento && c.Documento.includes(texto)) ||
            (c.razon_social && c.razon_social.toLowerCase().includes(texto)) ||
            (c.cliEmail && c.cliEmail.toLowerCase().includes(texto))
        );
    });

    const indiceUltimo = paginaActual * itemsPorPagina;
    const indicePrimero = indiceUltimo - itemsPorPagina;
    const clientesActuales = clientesFiltrados.slice(indicePrimero, indiceUltimo);
    const totalPaginas = Math.ceil(clientesFiltrados.length / itemsPorPagina);

    const cambiarPagina = (num) => setPaginaActual(num);
    const buscarDocumentoAPI = async () => {
        const doc = form.documento;
        if (!doc || (tipoCliente === 'natural' && doc.length !== 8) || (tipoCliente === 'empresa' && doc.length !== 11)) {
            alert(`Ingrese un ${tipoCliente === 'natural' ? 'DNI (8)' : 'RUC (11)'} válido.`);
            return;
        }

        setBuscandoAPI(true);
        try {
            const res = await fetch(`${API_URL}?op=buscar_documento&documento=${doc}`);
            const data = await res.json();

            if (data.success) {
                const info = data.data;
                if (tipoCliente === 'natural') {
                    setForm(prev => ({
                        ...prev,
                        nombres: info.nombres || '',
                        apellidos: info.apellidos || '',
                        direccion: ''
                    }));
                } else {
                    setForm(prev => ({
                        ...prev,
                        razonSocial: info.razon_social || '',
                        direccion: info.direccion || ''
                    }));
                }
            } else {
                alert("No se encontraron datos. Ingrese manualmente.");
            }
        } catch (error) {
            console.error(error);
            alert("Error de conexión. Ingrese manualmente.");
        } finally {
            setBuscandoAPI(false); // Desbloquear inputs
        }
    };
    const handleChange = (e) => {
        const { name, value } = e.target;
        const maxDoc = tipoCliente === 'natural' ? 8 : 11;

        if (name === 'documento') {
            if (value !== '' && !/^[0-9]+$/.test(value)) return;
            if (value.length > maxDoc) return;
        }
        setForm({ ...form, [name]: value });
    };

    const cambiarTipoCliente = (nuevoTipo) => {
        setTipoCliente(nuevoTipo);
        setForm(prev => ({ ...prev, documento: '', nombres: '', apellidos: '', razonSocial: '' }));
    };

    const handleGuardar = async (e) => {
        e.preventDefault();
        const lenReq = tipoCliente === 'natural' ? 8 : 11;
        if (form.documento.length !== lenReq) {
            alert(`El documento debe tener ${lenReq} dígitos.`);
            return;
        }

        const method = modoEdicion ? 'PUT' : 'POST';
        const payload = { tipo: tipoCliente, ...form };

        try {
            const res = await fetch(API_URL, {
                method: method,
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(payload)
            });
            const data = await res.json();

            if(data.success) {
                setModalAbierto(false);
                cargarClientes();
                alert(data.message);
            } else {
                alert(data.message);
            }
        } catch (error) { alert("Error de red"); }
    };

    const handleEditar = (c) => {
        const esEmpresa = c.Tipo === 'Empresa';
        setTipoCliente(esEmpresa ? 'empresa' : 'natural');
        setForm({
            idCliente: c.ID_CLIENTE,
            documento: c.Documento,
            nombres: c.cliNombres || '',
            apellidos: c.cliApellidos || '',
            razonSocial: c.razon_social || '',
            telefono: c.cliTelefono,
            email: c.cliEmail,
            direccion: c.cliDireccion
        });
        setModoEdicion(true);
        setModalAbierto(true);
    };

    const handleEliminar = async (id) => {
        if(!window.confirm("¿Eliminar cliente?")) return;
        try {
            await fetch(`${API_URL}?id=${id}`, { method: 'DELETE' });
            cargarClientes();
        } catch (error) { alert("Error al eliminar"); }
    };

    const abrirModalNuevo = () => {
        setForm({ idCliente: '', documento: '', nombres: '', apellidos: '', razonSocial: '', telefono: '', email: '', direccion: '' });
        setTipoCliente('natural');
        setModoEdicion(false);
        setModalAbierto(true);
    };
    return (
        <div className="space-y-6">
            {/* CABECERA Y BUSCADOR LOCAL */}
            <div className="flex flex-col md:flex-row justify-between items-center gap-4">
                <h2 className="text-2xl font-bold dark:text-white">Directorio de Clientes</h2>

                <div className="flex gap-2 w-full md:w-auto">
                    <div className="relative w-full md:w-64">
                        <input
                            type="text"
                            placeholder="Buscar por nombre o DNI..."
                            className="w-full pl-9 pr-4 py-2 rounded-lg border border-gray-200 dark:bg-[#111] dark:border-white/10 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                            value={terminoBusqueda}
                            onChange={(e) => {
                                setTerminoBusqueda(e.target.value);
                                setPaginaActual(1); // Reset a pág 1 al buscar
                            }}
                        />
                        <Search size={18} className="absolute left-3 top-2.5 text-gray-400" />
                    </div>

                    <button onClick={abrirModalNuevo} className="bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-lg flex items-center gap-2 shadow-lg transition-colors whitespace-nowrap">
                        <User size={20} /> <span className="hidden md:inline">Nuevo Cliente</span>
                    </button>
                </div>
            </div>
            <div className="bg-white dark:bg-[#111] rounded-xl border border-gray-200 dark:border-white/10 overflow-hidden shadow-sm flex flex-col justify-between min-h-[500px]">
                <div className="overflow-x-auto">
                    <table className="w-full text-left text-sm">
                        <thead className="bg-gray-50 dark:bg-white/5 text-gray-500 uppercase font-bold text-xs">
                        <tr>
                            <th className="p-4">Nombre / Razón Social</th>
                            <th className="p-4">Documento</th>
                            <th className="p-4">Tipo</th>
                            <th className="p-4">Contacto</th>
                            <th className="p-4 text-right">Acciones</th>
                        </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-100 dark:divide-white/5">
                        {clientesActuales.length > 0 ? (
                            clientesActuales.map(c => (
                                <tr key={c.ID_CLIENTE} className="hover:bg-gray-50 dark:hover:bg-white/5 transition-colors">
                                    <td className="p-4 font-medium dark:text-white">
                                        <div className="flex items-center gap-3">
                                            <div className={`h-8 w-8 rounded-full flex items-center justify-center text-white shrink-0 ${c.Tipo === 'Empresa' ? 'bg-blue-500' : 'bg-green-500'}`}>
                                                {c.Tipo === 'Empresa' ? <Building2 size={14}/> : <User size={14}/>}
                                            </div>
                                            {c.Nombre}
                                        </div>
                                    </td>
                                    <td className="p-4 text-gray-500 font-mono">{c.Documento}</td>
                                    <td className="p-4">
                                            <span className={`px-2 py-1 rounded text-xs ${c.Tipo === 'Empresa' ? 'bg-blue-100 text-blue-700' : 'bg-green-100 text-green-700'}`}>
                                                {c.Tipo}
                                            </span>
                                    </td>
                                    <td className="p-4 text-gray-500 flex flex-col gap-1">
                                        <span className="flex items-center gap-2"><Phone size={12}/> {c.cliTelefono}</span>
                                        {c.cliEmail && <span className="flex items-center gap-2"><Mail size={12}/> {c.cliEmail}</span>}
                                    </td>
                                    <td className="p-4 text-right space-x-2">
                                        <button onClick={() => handleEditar(c)} className="text-blue-600 hover:bg-blue-50 p-1 rounded"><Edit size={16}/></button>
                                        <button onClick={() => handleEliminar(c.ID_CLIENTE)} className="text-red-600 hover:bg-red-50 p-1 rounded"><Trash2 size={16}/></button>
                                    </td>
                                </tr>
                            ))
                        ) : (
                            <tr>
                                <td colSpan="5" className="p-8 text-center text-gray-500 dark:text-gray-400">
                                    No se encontraron resultados.
                                </td>
                            </tr>
                        )}
                        </tbody>
                    </table>
                </div>
                {clientesFiltrados.length > 0 && (
                    <div className="p-4 border-t border-gray-100 dark:border-white/5 flex items-center justify-between bg-gray-50/50 dark:bg-white/5">
                        <span className="text-xs text-gray-500 dark:text-gray-400">
                            Mostrando {indicePrimero + 1} - {Math.min(indiceUltimo, clientesFiltrados.length)} de {clientesFiltrados.length}
                        </span>

                        <div className="flex gap-2">
                            <button
                                onClick={() => cambiarPagina(paginaActual - 1)}
                                disabled={paginaActual === 1}
                                className="p-2 rounded hover:bg-gray-200 dark:hover:bg-white/10 disabled:opacity-50 disabled:cursor-not-allowed text-gray-600 dark:text-gray-300"
                            >
                                <ChevronLeft size={18} />
                            </button>

                            {/* Números de página */}
                            <div className="hidden md:flex gap-1">
                                {Array.from({ length: totalPaginas }, (_, i) => {
                                    const pageNum = i + 1;
                                    // Lógica simple para no mostrar 100 botones si hay muchas páginas
                                    if (totalPaginas > 7 && Math.abs(pageNum - paginaActual) > 2 && pageNum !== 1 && pageNum !== totalPaginas) {
                                        if (Math.abs(pageNum - paginaActual) === 3) return <span key={i} className="px-1 text-gray-400">...</span>;
                                        return null;
                                    }
                                    return (
                                        <button
                                            key={pageNum}
                                            onClick={() => cambiarPagina(pageNum)}
                                            className={`w-8 h-8 rounded text-xs font-bold transition-colors ${
                                                paginaActual === pageNum
                                                    ? 'bg-blue-600 text-white'
                                                    : 'text-gray-600 hover:bg-gray-200 dark:text-gray-400 dark:hover:bg-white/10'
                                            }`}
                                        >
                                            {pageNum}
                                        </button>
                                    );
                                })}
                            </div>

                            <button
                                onClick={() => cambiarPagina(paginaActual + 1)}
                                disabled={paginaActual === totalPaginas}
                                className="p-2 rounded hover:bg-gray-200 dark:hover:bg-white/10 disabled:opacity-50 disabled:cursor-not-allowed text-gray-600 dark:text-gray-300"
                            >
                                <ChevronRight size={18} />
                            </button>
                        </div>
                    </div>
                )}
            </div>
            {modalAbierto && (
                <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
                    <div className="bg-white dark:bg-[#18181b] w-full max-w-lg rounded-xl p-6 shadow-2xl border border-gray-200 dark:border-white/10">
                        <div className="flex justify-between mb-4 dark:text-white border-b pb-2 dark:border-white/10">
                            <h3 className="font-bold text-xl">{modoEdicion ? 'Editar Cliente' : 'Registrar Cliente'}</h3>
                            <button onClick={() => setModalAbierto(false)} className="hover:text-red-500"><X /></button>
                        </div>

                        {/* SELECTOR DE TIPO */}
                        <div className="flex gap-2 mb-4">
                            <button type="button" onClick={() => cambiarTipoCliente('natural')}
                                    className={`flex-1 p-2 rounded-lg border flex justify-center gap-2 transition-all ${tipoCliente === 'natural' ? 'bg-green-50 border-green-500 text-green-600' : 'border-gray-200 text-gray-400'}`}>
                                <User size={18}/> Natural
                            </button>
                            <button type="button" onClick={() => cambiarTipoCliente('empresa')}
                                    className={`flex-1 p-2 rounded-lg border flex justify-center gap-2 transition-all ${tipoCliente === 'empresa' ? 'bg-blue-50 border-blue-500 text-blue-600' : 'border-gray-200 text-gray-400'}`}>
                                <Building2 size={18}/> Empresa
                            </button>
                        </div>

                        <form onSubmit={handleGuardar} className="space-y-4">
                            {/* CAMPO DOCUMENTO + API SEARCH */}
                            <div>
                                <label className="text-xs font-bold text-gray-500 mb-1 block">
                                    {tipoCliente === 'natural' ? 'DNI (8 dígitos)' : 'RUC (11 dígitos)'}
                                </label>
                                <div className="flex gap-2">
                                    <input
                                        name="documento"
                                        placeholder={tipoCliente === 'natural' ? "00000000" : "00000000000"}
                                        className="w-full p-2 border rounded-lg dark:bg-black/50 dark:border-white/20 dark:text-white font-mono"
                                        maxLength={tipoCliente === 'natural' ? 8 : 11}
                                        value={form.documento}
                                        onChange={handleChange}
                                        required
                                    />
                                    <button
                                        type="button"
                                        onClick={buscarDocumentoAPI}
                                        disabled={buscandoAPI}
                                        className="bg-blue-600 text-white px-3 rounded-lg hover:bg-blue-700 disabled:opacity-50 transition-colors flex items-center justify-center w-12"
                                        title="Buscar en RENIEC/SUNAT"
                                    >
                                        {buscandoAPI ? <Loader2 size={20} className="animate-spin"/> : <Search size={20}/>}
                                    </button>
                                </div>
                            </div>

                            {tipoCliente === 'natural' ? (
                                <>
                                    <div className="grid grid-cols-2 gap-4">
                                        <div>
                                            <label className="text-xs font-bold text-gray-500 mb-1 block">Nombres</label>
                                            <input name="nombres" className="w-full p-2 border rounded-lg dark:bg-black/50 dark:border-white/20 dark:text-white bg-gray-50"
                                                   value={form.nombres} onChange={handleChange} required readOnly={buscandoAPI} />
                                        </div>
                                        <div>
                                            <label className="text-xs font-bold text-gray-500 mb-1 block">Apellidos</label>
                                            <input name="apellidos" className="w-full p-2 border rounded-lg dark:bg-black/50 dark:border-white/20 dark:text-white bg-gray-50"
                                                   value={form.apellidos} onChange={handleChange} required readOnly={buscandoAPI} />
                                        </div>
                                    </div>
                                </>
                            ) : (
                                <div>
                                    <label className="text-xs font-bold text-gray-500 mb-1 block">Razón Social</label>
                                    <input name="razonSocial" className="w-full p-2 border rounded-lg dark:bg-black/50 dark:border-white/20 dark:text-white bg-gray-50"
                                           value={form.razonSocial} onChange={e => setForm({...form, razonSocial: e.target.value})} required readOnly={buscandoAPI} />
                                </div>
                            )}

                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="text-xs font-bold text-gray-500 mb-1 block">Teléfono</label>
                                    <input name="telefono" className="w-full p-2 border rounded-lg dark:bg-black/50 dark:border-white/20 dark:text-white"
                                           value={form.telefono} onChange={handleChange} />
                                </div>
                                <div>
                                    <label className="text-xs font-bold text-gray-500 mb-1 block">Email</label>
                                    <input name="email" type="email" className="w-full p-2 border rounded-lg dark:bg-black/50 dark:border-white/20 dark:text-white"
                                           value={form.email} onChange={handleChange} />
                                </div>
                            </div>

                            <div>
                                <label className="text-xs font-bold text-gray-500 mb-1 block">Dirección</label>
                                <input name="direccion" className="w-full p-2 border rounded-lg dark:bg-black/50 dark:border-white/20 dark:text-white"
                                       value={form.direccion} onChange={e => setForm({...form, direccion: e.target.value})} readOnly={buscandoAPI} />
                            </div>

                            <div className="pt-4 flex justify-end gap-2 border-t dark:border-white/10 mt-4">
                                <button type="button" onClick={() => setModalAbierto(false)} className="px-4 py-2 text-gray-500 hover:bg-gray-100 rounded-lg dark:hover:bg-white/10">Cancelar</button>
                                <button type="submit" className="bg-red-600 hover:bg-red-700 text-white px-6 py-2 rounded-lg font-bold flex items-center gap-2 shadow-lg">
                                    <Save size={18} /> Guardar
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};
export default ClientsPage;