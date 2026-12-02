import { useState, useEffect } from 'react';
import { UserPlus, Shield, Key, X, Save, Trash2, Edit } from 'lucide-react';
import { apiUrl } from '../config/api';

// RUTAS API
const API_ACCESOS = apiUrl('/api_accesos.php');
const API_PERSONAL = apiUrl('/api_personal.php');

const AccessPage = () => {
    const [usuarios, setUsuarios] = useState([]);
    const [empleadosDisponibles, setEmpleadosDisponibles] = useState([]);
    const [modalAbierto, setModalAbierto] = useState(false);
    const [modoEdicion, setModoEdicion] = useState(false);

    const [form, setForm] = useState({
        idUsuario: '', usuario: '', password: '', idEmpleado: '', palabraRecuperacion: '', estado: 'Activo'
    });

    useEffect(() => {
        cargarUsuarios();
        cargarEmpleados();
    }, []);

    const cargarUsuarios = async () => {
        try {
            const res = await fetch(API_ACCESOS);
            const data = await res.json();
            if(data.success) setUsuarios(data.data);
        } catch (error) { console.error("Error usuarios:", error); }
    };

    const cargarEmpleados = async () => {
        try {
            // Reutilizamos la API de personal para llenar el select
            const res = await fetch(API_PERSONAL);
            const data = await res.json();
            if(data.success) {
                // Filtramos: Solo mostramos empleados que NO tienen acceso ('Sin Acceso')
                // OJO: Esto es para CREAR. Al editar no cambiamos el empleado.
                setEmpleadosDisponibles(data.data.filter(e => e.EstadoSistema === 'Sin Acceso'));
            }
        } catch (error) { console.error("Error empleados:", error); }
    };

    // --- VALIDACIÓN INPUTS ---
    const handleChange = (e) => {
        const { name, value } = e.target;

        // Validar Usuario: Sin espacios y solo alfanumérico
        if (name === 'usuario') {
            if (value !== '' && !/^[a-zA-Z0-9_]+$/.test(value)) return;
        }

        setForm({ ...form, [name]: value });
    };

    const handleGuardar = async (e) => {
        e.preventDefault();
        const method = modoEdicion ? 'PUT' : 'POST';

        // Validación extra frontend
        if (!modoEdicion && form.password.length < 4) {
            alert("La contraseña es muy corta (mínimo 4 caracteres)");
            return;
        }

        try {
            const res = await fetch(API_ACCESOS, {
                method: method,
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(form)
            });
            const data = await res.json();

            if(data.success) {
                setModalAbierto(false);
                cargarUsuarios();
                cargarEmpleados(); // Recargar para actualizar lista de disponibles
                alert(data.message);
            } else {
                alert(data.message);
            }
        } catch (error) { alert("Error de red"); }
    };

    const handleEditar = (u) => {
        setForm({
            idUsuario: u.ID_USUARIO,
            usuario: u.Usuario,
            password: '', // Vacío por seguridad
            idEmpleado: u.ID_EMPLEADO, // Solo referencia, no se edita
            palabraRecuperacion: u.palabra_de_recuperacion,
            estado: u.Estado
        });
        setModoEdicion(true);
        setModalAbierto(true);
    };

    const handleEliminar = async (id) => {
        if(!window.confirm("¿Eliminar credencial? El empleado perderá el acceso.")) return;
        try {
            const res = await fetch(`${API_ACCESOS}?id=${id}`, { method: 'DELETE' });
            const data = await res.json();
            if(data.success) {
                cargarUsuarios();
                cargarEmpleados(); // El empleado vuelve a estar disponible
                alert(data.message);
            } else {
                alert(data.message);
            }
        } catch (error) { alert("Error al eliminar"); }
    };

    const abrirModalNuevo = () => {
        setForm({ idUsuario: '', usuario: '', password: '', idEmpleado: '', palabraRecuperacion: '', estado: 'Activo' });
        setModoEdicion(false);
        setModalAbierto(true);
    };

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                <h2 className="text-2xl font-bold dark:text-white">Control de Accesos</h2>
                <button onClick={abrirModalNuevo} className="bg-gray-900 dark:bg-white dark:text-black text-white px-4 py-2 rounded-lg flex items-center gap-2 hover:opacity-90 transition-all shadow-lg">
                    <UserPlus size={20} /> Crear Credencial
                </button>
            </div>

            <div className="bg-white dark:bg-[#111] rounded-xl border border-gray-200 dark:border-white/10 overflow-hidden shadow-sm">
                <table className="w-full text-left text-sm">
                    <thead className="bg-gray-50 dark:bg-white/5 text-gray-500 uppercase font-bold text-xs">
                    <tr>
                        <th className="p-4">Usuario</th>
                        <th className="p-4">Empleado Vinculado</th>
                        <th className="p-4">Rol</th>
                        <th className="p-4">Estado</th>
                        <th className="p-4 text-right">Acciones</th>
                    </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100 dark:divide-white/5">
                    {usuarios.map((u) => (
                        <tr key={u.ID_USUARIO} className="hover:bg-gray-50 dark:hover:bg-white/5 transition-colors">
                            <td className="p-4 font-mono font-bold text-blue-600 dark:text-blue-400">@{u.Usuario}</td>
                            <td className="p-4 font-medium dark:text-gray-200">{u.NombreEmpleado}</td>
                            <td className="p-4 text-gray-500">{u.Rol}</td>
                            <td className="p-4">
                                    <span className={`px-2.5 py-0.5 rounded-full text-xs font-medium ${u.Estado === 'Activo' ? 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400' : 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400'}`}>
                                        {u.Estado}
                                    </span>
                            </td>
                            <td className="p-4 text-right space-x-2">
                                <button onClick={() => handleEditar(u)} className="text-blue-600 hover:bg-blue-50 p-1 rounded" title="Editar / Reset Password"><Edit size={16}/></button>
                                <button onClick={() => handleEliminar(u.ID_USUARIO)} className="text-red-600 hover:bg-red-50 p-1 rounded" title="Eliminar"><Trash2 size={16}/></button>
                            </td>
                        </tr>
                    ))}
                    </tbody>
                </table>
            </div>

            {/* MODAL */}
            {modalAbierto && (
                <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
                    <div className="bg-white dark:bg-[#18181b] w-full max-w-md rounded-xl p-6 shadow-2xl border border-gray-200 dark:border-white/10">
                        <div className="flex justify-between mb-6 border-b pb-2 dark:text-white border-gray-100 dark:border-white/10">
                            <h3 className="font-bold text-xl">{modoEdicion ? 'Editar Credencial' : 'Asignar Credencial'}</h3>
                            <button onClick={() => setModalAbierto(false)} className="hover:text-red-500"><X /></button>
                        </div>
                        <form onSubmit={handleGuardar} className="space-y-4">

                            {!modoEdicion && (
                                <div>
                                    <label className="text-xs font-bold text-gray-500 uppercase mb-1 block">Empleado</label>
                                    <select className="w-full p-2 border rounded-lg dark:bg-black/50 dark:border-white/20 dark:text-white" required
                                            value={form.idEmpleado} onChange={e => setForm({...form, idEmpleado: e.target.value})}>
                                        <option value="">Seleccione Empleado...</option>
                                        {empleadosDisponibles.map(e => (
                                            <option key={e.ID_EMPLEADO} value={e.ID_EMPLEADO}>{e.empNombres} {e.empApellidos}</option>
                                        ))}
                                    </select>
                                    {empleadosDisponibles.length === 0 && (
                                        <p className="text-xs text-orange-500 mt-1">No hay empleados sin acceso disponible.</p>
                                    )}
                                </div>
                            )}

                            <div>
                                <label className="text-xs font-bold text-gray-500 uppercase mb-1 block">Usuario</label>
                                <input
                                    name="usuario"
                                    className="w-full p-2 border rounded-lg bg-gray-50 dark:bg-black/50 dark:border-white/20 dark:text-white focus:ring-2 focus:ring-blue-500 outline-none"
                                    required
                                    value={form.usuario}
                                    onChange={handleChange}
                                    placeholder="ej: juan_perez"
                                />
                            </div>

                            <div>
                                <label className="text-xs font-bold text-gray-500 uppercase mb-1 block">
                                    {modoEdicion ? 'Nueva Contraseña (Opcional)' : 'Contraseña'}
                                </label>
                                <div className="relative">
                                    <input
                                        type="password"
                                        name="password"
                                        className="w-full p-2 pl-8 border rounded-lg dark:bg-black/50 dark:border-white/20 dark:text-white"
                                        value={form.password}
                                        onChange={e => setForm({...form, password: e.target.value})}
                                        placeholder={modoEdicion ? "Dejar vacío para no cambiar" : "Mínimo 4 caracteres"}
                                    />
                                    <Key size={14} className="absolute left-2.5 top-3 text-gray-400"/>
                                </div>
                            </div>

                            <div>
                                <label className="text-xs font-bold text-gray-500 uppercase mb-1 block">Palabra Clave (Recuperación)</label>
                                <input
                                    name="palabraRecuperacion"
                                    className="w-full p-2 border rounded-lg dark:bg-black/50 dark:border-white/20 dark:text-white"
                                    required
                                    value={form.palabraRecuperacion}
                                    onChange={handleChange}
                                />
                            </div>

                            {modoEdicion && (
                                <div>
                                    <label className="text-xs font-bold text-gray-500 uppercase mb-1 block">Estado</label>
                                    <select
                                        name="estado"
                                        className="w-full p-2 border rounded-lg dark:bg-black/50 dark:border-white/20 dark:text-white"
                                        value={form.estado}
                                        onChange={e => setForm({...form, estado: e.target.value})}
                                    >
                                        <option value="Activo">Activo</option>
                                        <option value="Inactivo">Inactivo</option>
                                    </select>
                                </div>
                            )}

                            <div className="pt-4 flex justify-end gap-2 mt-4 border-t dark:border-white/10">
                                <button type="button" onClick={() => setModalAbierto(false)} className="px-4 py-2 text-gray-500 hover:bg-gray-100 rounded-lg dark:hover:bg-white/10 transition-colors">Cancelar</button>
                                <button type="submit" className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2 rounded-lg font-bold flex items-center gap-2 shadow-lg shadow-blue-500/30 transition-all">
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
export default AccessPage;