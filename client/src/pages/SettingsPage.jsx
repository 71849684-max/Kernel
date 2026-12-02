import { useState, useEffect } from 'react';
import { Settings, Monitor, Tag, Users, Briefcase, Plus, Trash2, Edit2, X, Save, Activity } from 'lucide-react';
import { apiUrl } from '../config/api';

const API_URL = apiUrl('/api_configuracion.php');

const SettingsPage = () => {
    // Estados principales
    const [activeTab, setActiveTab] = useState('TIPO');
    const [items, setItems] = useState([]);

    // Estado del formulario
    const [nombreInput, setNombreInput] = useState('');
    const [colorInput, setColorInput] = useState('#808080'); // Nuevo estado para color
    const [editandoId, setEditandoId] = useState(null);
    const [cargando, setCargando] = useState(false);

    const tabs = {
        'TIPO': { title: 'Tipos de Equipo', icon: <Monitor/>, placeholder: 'Ej: Laptop, Impresora...' },
        'MARCA': { title: 'Marcas', icon: <Tag/>, placeholder: 'Ej: HP, Lenovo, Epson...' },
        'ACCESORIO': { title: 'Accesorios', icon: <Briefcase/>, placeholder: 'Ej: Cargador, Mouse...' },
        'ESTADO': { title: 'Estados', icon: <Activity/>, placeholder: 'Ej: Reparado, En Taller...' }, // NUEVO
        'CARGO': { title: 'Cargos', icon: <Users/>, placeholder: 'Ej: Técnico, Recepcionista...' }
    };

    useEffect(() => {
        setNombreInput('');
        setColorInput('#808080'); // Reset color
        setEditandoId(null);
        cargarDatos();
    }, [activeTab]);

    const cargarDatos = async () => {
        setCargando(true);
        try {
            const res = await fetch(`${API_URL}?entidad=${activeTab}`);
            const data = await res.json();
            if (data.success) setItems(data.data);
        } catch (error) { console.error(error); }
        finally { setCargando(false); }
    };

    const handleGuardar = async (e) => {
        e.preventDefault();
        if (!nombreInput.trim()) return;

        const metodo = editandoId ? 'PUT' : 'POST';
        const payload = {
            entidad: activeTab,
            nombre: nombreInput,
            id: editandoId,
            color: activeTab === 'ESTADO' ? colorInput : null // Enviamos color solo si es Estado
        };

        try {
            const res = await fetch(API_URL, {
                method: metodo,
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(payload)
            });
            const data = await res.json();

            if (data.success) {
                setNombreInput('');
                setColorInput('#808080');
                setEditandoId(null);
                cargarDatos();
            } else {
                alert("Error: " + data.message);
            }
        } catch (error) { alert("Error de conexión"); }
    };

    const iniciarEdicion = (item) => {
        setNombreInput(item.nombre);
        // Si tiene color (es estado), lo cargamos, sino default
        if(item.color) setColorInput(item.color);
        setEditandoId(item.id);
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    const cancelarEdicion = () => {
        setNombreInput('');
        setColorInput('#808080');
        setEditandoId(null);
    };

    const handleEliminar = async (id) => {
        if (!window.confirm("¿Seguro que desea eliminar este elemento?")) return;
        try {
            await fetch(`${API_URL}?entidad=${activeTab}&id=${id}`, { method: 'DELETE' });
            cargarDatos();
            if(editandoId === id) cancelarEdicion();
        } catch (error) { alert("Error al eliminar"); }
    };

    return (
        <div className="max-w-4xl mx-auto space-y-6">
            <h2 className="text-2xl font-bold dark:text-white flex items-center gap-2">
                <Settings className="text-gray-700 dark:text-gray-200" /> Configuración del Sistema
            </h2>

            {/* --- TABS --- */}
            <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-hide">
                {Object.keys(tabs).map((key) => (
                    <button
                        key={key}
                        onClick={() => setActiveTab(key)}
                        className={`flex items-center gap-2 px-4 py-2 rounded-lg font-medium transition-all whitespace-nowrap border
                            ${activeTab === key
                            ? 'bg-blue-600 text-white border-blue-600 shadow-md'
                            : 'bg-white dark:bg-[#111] text-gray-500 dark:text-gray-400 border-transparent hover:bg-gray-50 dark:hover:bg-white/5'
                        }`}
                    >
                        {tabs[key].icon}
                        {tabs[key].title}
                    </button>
                ))}
            </div>

            <div className="bg-white dark:bg-[#111] rounded-xl border border-gray-200 dark:border-white/10 shadow-sm p-6">

                <div className="mb-6 border-b dark:border-white/10 pb-4">
                    <h3 className="text-xl font-bold dark:text-white flex items-center gap-2">
                        {tabs[activeTab].icon} Gestionar {tabs[activeTab].title}
                    </h3>
                    <p className="text-gray-400 text-sm mt-1">
                        {editandoId ? "Modifique los datos y guarde cambios." : "Agregue nuevas opciones al sistema."}
                    </p>
                </div>

                {/* --- FORMULARIO --- */}
                <form onSubmit={handleGuardar} className="flex gap-2 mb-8 sticky top-0 bg-white dark:bg-[#111] z-10 py-2 items-center">

                    {/* Input de Nombre */}
                    <div className="relative flex-1">
                        <input
                            type="text"
                            className={`w-full p-3 pl-4 border rounded-lg outline-none transition-all dark:bg-black/50 dark:text-white
                                ${editandoId ? 'border-blue-500 ring-2 ring-blue-100' : 'border-gray-200 focus:border-blue-400'}`}
                            placeholder={tabs[activeTab].placeholder}
                            value={nombreInput}
                            onChange={e => setNombreInput(e.target.value)}
                            autoFocus
                        />
                    </div>

                    {/* SELECTOR DE COLOR (Solo visible en ESTADO) */}
                    {activeTab === 'ESTADO' && (
                        <div className="flex flex-col items-center gap-1">
                            <input
                                type="color"
                                value={colorInput}
                                onChange={(e) => setColorInput(e.target.value)}
                                className="h-12 w-16 p-1 rounded cursor-pointer border border-gray-200 bg-white"
                                title="Seleccionar Color"
                            />
                        </div>
                    )}

                    <button
                        type="submit"
                        className={`px-6 py-3 rounded-lg flex items-center gap-2 font-bold shadow-md transition-all text-white h-12
                            ${editandoId ? 'bg-blue-600 hover:bg-blue-700' : 'bg-green-600 hover:bg-green-700'}`}
                    >
                        {editandoId ? <Save size={20}/> : <Plus size={20}/>}
                        <span className="hidden sm:inline">{editandoId ? 'Actualizar' : 'Agregar'}</span>
                    </button>

                    {editandoId && (
                        <button
                            type="button"
                            onClick={cancelarEdicion}
                            className="bg-gray-100 hover:bg-gray-200 text-gray-600 px-4 py-3 h-12 rounded-lg font-bold transition-colors"
                        >
                            <X size={20}/>
                        </button>
                    )}
                </form>

                {/* --- LISTA --- */}
                <div className="border rounded-lg dark:border-white/10 overflow-hidden">
                    <table className="w-full text-left">
                        <thead className="bg-gray-50 dark:bg-white/5 uppercase text-xs font-bold text-gray-500">
                        <tr>
                            <th className="p-4 w-20 text-center">ID</th>
                            {activeTab === 'ESTADO' && <th className="p-4 w-20 text-center">Color</th>}
                            <th className="p-4">Nombre</th>
                            <th className="p-4 text-right">Acciones</th>
                        </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-100 dark:divide-white/5">
                        {cargando ? (
                            <tr><td colSpan="4" className="p-8 text-center text-gray-400">Cargando...</td></tr>
                        ) : items.length === 0 ? (
                            <tr><td colSpan="4" className="p-8 text-center text-gray-400">No hay registros.</td></tr>
                        ) : (
                            items.map(item => (
                                <tr key={item.id} className={`transition-colors ${editandoId === item.id ? 'bg-blue-50 dark:bg-blue-900/10' : 'hover:bg-gray-50 dark:hover:bg-white/5'}`}>
                                    <td className="p-4 text-center font-mono text-gray-400 text-xs">#{item.id}</td>

                                    {/* Columna Color solo para Estados */}
                                    {activeTab === 'ESTADO' && (
                                        <td className="p-4 text-center">
                                            <div
                                                className="w-8 h-8 rounded-full border border-gray-200 shadow-sm mx-auto"
                                                style={{ backgroundColor: item.color }}
                                                title={item.color}
                                            ></div>
                                        </td>
                                    )}

                                    <td className={`p-4 font-medium ${editandoId === item.id ? 'text-blue-600 font-bold' : 'dark:text-white'}`}>
                                        {item.nombre}
                                    </td>
                                    <td className="p-4 text-right space-x-2">
                                        <button onClick={() => iniciarEdicion(item)} className="text-blue-600 hover:bg-blue-100 p-2 rounded-lg"><Edit2 size={18}/></button>
                                        <button onClick={() => handleEliminar(item.id)} className="text-red-500 hover:bg-red-100 p-2 rounded-lg"><Trash2 size={18}/></button>
                                    </td>
                                </tr>
                            ))
                        )}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
};

export default SettingsPage;