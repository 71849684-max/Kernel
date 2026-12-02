import { useState, useEffect } from 'react';
import { Plus, Phone, Mail, Edit, Trash2, X, Save, ShieldCheck, ShieldAlert } from 'lucide-react';
import { apiUrl } from '../config/api';

const API_URL = apiUrl('/api_personal.php');

const StaffPage = () => {
    const [personal, setPersonal] = useState([]);
    const [cargos, setCargos] = useState([]);
    const [modalAbierto, setModalAbierto] = useState(false);
    const [modoEdicion, setModoEdicion] = useState(false);

    const [form, setForm] = useState({
        idEmpleado: '', nombres: '', apellidos: '', telefono: '', email: '', idCargo: ''
    });

    useEffect(() => {
        cargarPersonal();
        cargarCargos();
    }, []);

    const cargarPersonal = async () => {
        try {
            const res = await fetch(API_URL);
            const data = await res.json();
            if(data.success) setPersonal(data.data);
            else console.error(data.message);
        } catch (error) { console.error("Error conexión:", error); }
    };

    const cargarCargos = async () => {
        try {
            const res = await fetch(`${API_URL}?op=cargos`);
            const data = await res.json();
            if(data.success) setCargos(data.data);
        } catch (error) { console.error("Error cargos:", error); }
    };

    // --- VALIDACIONES EN TIEMPO REAL ---
    const handleChange = (e) => {
        const { name, value } = e.target;

        if (name === 'telefono') {
            if (value !== '' && !/^[0-9]+$/.test(value)) return;
            if (value.length > 15) return;
        }

        if (name === 'nombres' || name === 'apellidos') {
            if (value !== '' && !/^[a-zA-ZáéíóúÁÉÍÓÚñÑ\s]+$/.test(value)) return;
        }

        setForm({ ...form, [name]: value });
    };

    const handleGuardar = async (e) => {
        e.preventDefault();

        if (form.telefono.length < 7) {
            alert("El teléfono debe tener al menos 7 dígitos");
            return;
        }

        const method = modoEdicion ? 'PUT' : 'POST';

        try {
            const res = await fetch(API_URL, {
                method: method,
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(form)
            });
            const data = await res.json();

            if(data.success) {
                setModalAbierto(false);
                cargarPersonal();
                setForm({ idEmpleado: '', nombres: '', apellidos: '', telefono: '', email: '', idCargo: '' });
                alert(data.message);
            } else {
                alert(data.message);
            }
        } catch (error) { alert("Error de red"); }
    };

    const handleEditar = (emp) => {
        setForm({
            idEmpleado: emp.ID_EMPLEADO,
            nombres: emp.empNombres,
            apellidos: emp.empApellidos,
            telefono: emp.empTelefono,
            email: emp.empEmail,
            idCargo: emp.ID_CARGO
        });
        setModoEdicion(true);
        setModalAbierto(true);
    };

    const handleEliminar = async (id) => {
        if(!window.confirm("¿Seguro que deseas eliminar?")) return;
        try {
            const res = await fetch(`${API_URL}?id=${id}`, { method: 'DELETE' });
            const data = await res.json();
            if(data.success) { cargarPersonal(); alert(data.message); }
            else alert(data.message);
        } catch (error) { alert("Error de red"); }
    };

    const abrirModalNuevo = () => {
        setForm({ idEmpleado: '', nombres: '', apellidos: '', telefono: '', email: '', idCargo: '' });
        setModoEdicion(false);
        setModalAbierto(true);
    };

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                <h2 className="text-2xl font-bold dark:text-white">Personal</h2>
                <button onClick={abrirModalNuevo} className="bg-red-600 text-white px-4 py-2 rounded-lg flex items-center gap-2">
                    <Plus size={20} /> Nuevo
                </button>
            </div>

            <div className="bg-white dark:bg-[#111] rounded-xl border border-gray-200 dark:border-white/10 overflow-hidden shadow-sm">
                <table className="w-full text-left text-sm">
                    <thead className="bg-gray-50 dark:bg-white/5 text-gray-500 uppercase font-bold text-xs">
                    <tr>
                        <th className="p-4">Nombre</th>
                        <th className="p-4">Cargo</th>
                        <th className="p-4">Contacto</th>
                        {/* NUEVA COLUMNA DE ESTADO */}
                        <th className="p-4">Acceso Sistema</th>
                        <th className="p-4 text-right">Acciones</th>
                    </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100 dark:divide-white/5">
                    {personal.map((p) => (
                        <tr key={p.ID_EMPLEADO} className="hover:bg-gray-50 dark:hover:bg-white/5 transition-colors">
                            <td className="p-4 font-medium dark:text-gray-200">{p.empNombres} {p.empApellidos}</td>
                            <td className="p-4 text-gray-500">{p.Cargo}</td>
                            <td className="p-4 text-gray-500 flex flex-col gap-1">
                                <span className="flex items-center gap-2"><Phone size={12}/> {p.empTelefono}</span>
                                <span className="flex items-center gap-2"><Mail size={12}/> {p.empEmail}</span>
                            </td>

                            {/* NUEVA CELDA DE ESTADO */}
                            <td className="p-4">
                                {p.EstadoSistema === 'Con Acceso' ? (
                                    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400">
                                            <ShieldCheck size={12} /> Con Acceso
                                        </span>
                                ) : (
                                    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-400">
                                            <ShieldAlert size={12} /> Sin Acceso
                                        </span>
                                )}
                            </td>

                            <td className="p-4 text-right space-x-2">
                                <button onClick={() => handleEditar(p)} className="text-blue-600 hover:bg-blue-50 p-1 rounded transition-colors" title="Editar">
                                    <Edit size={16}/>
                                </button>
                                <button onClick={() => handleEliminar(p.ID_EMPLEADO)} className="text-red-600 hover:bg-red-50 p-1 rounded transition-colors" title="Eliminar">
                                    <Trash2 size={16}/>
                                </button>
                            </td>
                        </tr>
                    ))}
                    </tbody>
                </table>
            </div>

            {/* MODAL */}
            {modalAbierto && (
                <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
                    <div className="bg-white dark:bg-[#18181b] w-full max-w-lg rounded-xl p-6 shadow-2xl border border-gray-200 dark:border-white/10">
                        <div className="flex justify-between mb-6 border-b pb-2 dark:text-white border-gray-100 dark:border-white/10">
                            <h3 className="font-bold text-xl">{modoEdicion ? 'Editar Empleado' : 'Registrar Empleado'}</h3>
                            <button onClick={() => setModalAbierto(false)} className="hover:bg-gray-100 dark:hover:bg-white/10 rounded p-1"><X /></button>
                        </div>
                        <form onSubmit={handleGuardar} className="space-y-4">
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="text-xs font-bold text-gray-500 mb-1 block">Nombres</label>
                                    <input
                                        name="nombres"
                                        placeholder="Solo letras"
                                        className="w-full p-2 border rounded-lg bg-gray-50 dark:bg-black/50 dark:border-white/20 dark:text-white focus:ring-2 focus:ring-red-500 outline-none transition-all"
                                        required
                                        value={form.nombres}
                                        onChange={handleChange}
                                    />
                                </div>
                                <div>
                                    <label className="text-xs font-bold text-gray-500 mb-1 block">Apellidos</label>
                                    <input
                                        name="apellidos"
                                        placeholder="Solo letras"
                                        className="w-full p-2 border rounded-lg bg-gray-50 dark:bg-black/50 dark:border-white/20 dark:text-white focus:ring-2 focus:ring-red-500 outline-none transition-all"
                                        required
                                        value={form.apellidos}
                                        onChange={handleChange}
                                    />
                                </div>
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="text-xs font-bold text-gray-500 mb-1 block">Teléfono</label>
                                    <input
                                        name="telefono"
                                        placeholder="Solo números"
                                        className="w-full p-2 border rounded-lg bg-gray-50 dark:bg-black/50 dark:border-white/20 dark:text-white focus:ring-2 focus:ring-red-500 outline-none transition-all"
                                        value={form.telefono}
                                        onChange={handleChange}
                                        maxLength={15}
                                    />
                                </div>
                                <div>
                                    <label className="text-xs font-bold text-gray-500 mb-1 block">Email</label>
                                    <input
                                        name="email"
                                        type="email"
                                        placeholder="correo@ejemplo.com"
                                        className="w-full p-2 border rounded-lg bg-gray-50 dark:bg-black/50 dark:border-white/20 dark:text-white focus:ring-2 focus:ring-red-500 outline-none transition-all"
                                        value={form.email}
                                        onChange={handleChange}
                                    />
                                </div>
                            </div>
                            <div>
                                <label className="text-xs font-bold text-gray-500 mb-1 block">Cargo</label>
                                <select
                                    name="idCargo"
                                    className="w-full p-2 border rounded-lg bg-gray-50 dark:bg-black/50 dark:border-white/20 dark:text-white focus:ring-2 focus:ring-red-500 outline-none transition-all"
                                    required
                                    value={form.idCargo}
                                    onChange={handleChange}
                                >
                                    <option value="">Seleccione Cargo...</option>
                                    {cargos.map(c => <option key={c.ID_CARGO} value={c.ID_CARGO}>{c.carNombre}</option>)}
                                </select>
                            </div>

                            <div className="pt-4 flex justify-end gap-2 border-t dark:border-white/10 mt-4">
                                <button type="button" onClick={() => setModalAbierto(false)} className="px-4 py-2 text-gray-500 hover:bg-gray-100 dark:hover:bg-white/10 rounded-lg transition-colors">Cancelar</button>
                                <button type="submit" className="bg-red-600 hover:bg-red-700 text-white px-6 py-2 rounded-lg font-bold flex items-center gap-2 shadow-lg shadow-red-500/30 transition-all">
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
export default StaffPage;