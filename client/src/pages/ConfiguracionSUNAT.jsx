import { useState, useEffect } from 'react';
import { Save, Building2, KeyRound, FileKey2, ShieldCheck, UploadCloud } from 'lucide-react';
import { apiUrl } from '../config/api';

const API_SUNAT_CONFIG = apiUrl('/api_sunat_config.php');

const ConfiguracionSUNAT = () => {
    const [form, setForm] = useState({
        RUC: '', RazonSocial: '', NombreComercial: '', Direccion: '', Ubigeo: '',
        Distrito: '', Provincia: '', Departamento: '', UsuarioSOL: '',
        ClaveSOL: '', CertificadoPassword: '', EntornoSUNAT: 0
    });

    const [certificadoFile, setCertificadoFile] = useState(null);
    const [guardando, setGuardando] = useState(false);

    useEffect(() => {
        cargarConfiguracion();
    }, []);

    const cargarConfiguracion = async () => {
        try {
            const res = await fetch(API_SUNAT_CONFIG);
            const data = await res.json();
            if(data.success && data.data) {
                const datosLimpios = {};
                for (const key in data.data) {
                    datosLimpios[key] = data.data[key] !== null ? data.data[key] : '';
                }
                setForm(datosLimpios);
            }
        } catch (error) {
            console.error("Error al cargar configuración:", error);
        }
    };

    const handleChange = (e) => {
        const { name, value } = e.target;
        setForm({ ...form, [name]: value });
    };

    const handleFileChange = (e) => {
        setCertificadoFile(e.target.files[0]);
    };

    const handleGuardar = async (e) => {
        e.preventDefault();
        setGuardando(true);

        const dataToSend = new FormData();
        Object.keys(form).forEach(key => {
            dataToSend.append(key, form[key]);
        });

        if (certificadoFile) {
            dataToSend.append('certificado', certificadoFile);
        }

        try {
            const res = await fetch(API_SUNAT_CONFIG, {
                method: 'POST',
                body: dataToSend
            });
            const data = await res.json();

            if(data.success) {
                alert("✅ " + data.message);
                setCertificadoFile(null); // Limpiar input file
                // Forzar recarga de los datos visuales
                cargarConfiguracion();
            } else {
                alert("❌ " + data.message);
            }
        } catch (error) {
            alert("Error de conexión al guardar.");
        } finally {
            setGuardando(false);
        }
    };

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                <h2 className="text-2xl font-bold dark:text-white flex items-center gap-2">
                    <ShieldCheck className="text-blue-600 dark:text-blue-400" />
                    Configuración SUNAT
                </h2>
                <button
                    onClick={handleGuardar}
                    disabled={guardando}
                    className="bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white px-6 py-2 rounded-lg font-bold flex items-center gap-2 shadow-lg shadow-blue-500/30 transition-all"
                >
                    <Save size={20} /> {guardando ? 'Guardando...' : 'Guardar Cambios'}
                </button>
            </div>

            <form onSubmit={handleGuardar} className="grid grid-cols-1 lg:grid-cols-2 gap-6">

                {/* COLUMNA IZQUIERDA: DATOS DE LA EMPRESA */}
                <div className="bg-white dark:bg-[#111] rounded-xl border border-gray-200 dark:border-white/10 p-6 shadow-sm space-y-4">
                    <div className="flex items-center gap-2 mb-4 border-b border-gray-100 dark:border-white/10 pb-3">
                        <Building2 className="text-gray-400" size={20} />
                        <h3 className="font-bold text-lg dark:text-white">Datos Fiscales (Emisor)</h3>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <div className="col-span-2 sm:col-span-1">
                            <label className="text-xs font-bold text-gray-500 uppercase mb-1 block">RUC</label>
                            <input name="RUC" maxLength="11" required value={form.RUC} onChange={handleChange}
                                   className="w-full p-2 border rounded-lg bg-gray-50 dark:bg-black/50 dark:border-white/20 dark:text-white focus:ring-2 focus:ring-blue-500 outline-none" />
                        </div>
                        <div className="col-span-2 sm:col-span-1">
                            <label className="text-xs font-bold text-gray-500 uppercase mb-1 block">Ubigeo (INEI)</label>
                            <input name="Ubigeo" maxLength="6" required value={form.Ubigeo} onChange={handleChange}
                                   className="w-full p-2 border rounded-lg bg-gray-50 dark:bg-black/50 dark:border-white/20 dark:text-white focus:ring-2 focus:ring-blue-500 outline-none" />
                        </div>
                        <div className="col-span-2">
                            <label className="text-xs font-bold text-gray-500 uppercase mb-1 block">Razón Social</label>
                            <input name="RazonSocial" required value={form.RazonSocial} onChange={handleChange}
                                   className="w-full p-2 border rounded-lg bg-gray-50 dark:bg-black/50 dark:border-white/20 dark:text-white focus:ring-2 focus:ring-blue-500 outline-none" />
                        </div>
                        <div className="col-span-2">
                            <label className="text-xs font-bold text-gray-500 uppercase mb-1 block">Nombre Comercial</label>
                            <input name="NombreComercial" value={form.NombreComercial} onChange={handleChange}
                                   className="w-full p-2 border rounded-lg bg-gray-50 dark:bg-black/50 dark:border-white/20 dark:text-white focus:ring-2 focus:ring-blue-500 outline-none" />
                        </div>
                        <div className="col-span-2">
                            <label className="text-xs font-bold text-gray-500 uppercase mb-1 block">Dirección Fiscal</label>
                            <input name="Direccion" required value={form.Direccion} onChange={handleChange}
                                   className="w-full p-2 border rounded-lg bg-gray-50 dark:bg-black/50 dark:border-white/20 dark:text-white focus:ring-2 focus:ring-blue-500 outline-none" />
                        </div>
                        <div className="col-span-2 sm:col-span-1">
                            <label className="text-xs font-bold text-gray-500 uppercase mb-1 block">Departamento</label>
                            <input name="Departamento" required value={form.Departamento} onChange={handleChange}
                                   className="w-full p-2 border rounded-lg bg-gray-50 dark:bg-black/50 dark:border-white/20 dark:text-white focus:ring-2 focus:ring-blue-500 outline-none" />
                        </div>
                        <div className="col-span-2 sm:col-span-1">
                            <label className="text-xs font-bold text-gray-500 uppercase mb-1 block">Provincia</label>
                            <input name="Provincia" required value={form.Provincia} onChange={handleChange}
                                   className="w-full p-2 border rounded-lg bg-gray-50 dark:bg-black/50 dark:border-white/20 dark:text-white focus:ring-2 focus:ring-blue-500 outline-none" />
                        </div>
                        <div className="col-span-2 sm:col-span-1">
                            <label className="text-xs font-bold text-gray-500 uppercase mb-1 block">Distrito</label>
                            <input name="Distrito" required value={form.Distrito} onChange={handleChange}
                                   className="w-full p-2 border rounded-lg bg-gray-50 dark:bg-black/50 dark:border-white/20 dark:text-white focus:ring-2 focus:ring-blue-500 outline-none" />
                        </div>
                    </div>
                </div>

                {/* COLUMNA DERECHA: CREDENCIALES Y CERTIFICADO */}
                <div className="space-y-6">
                    {/* CREDENCIALES */}
                    <div className="bg-white dark:bg-[#111] rounded-xl border border-gray-200 dark:border-white/10 p-6 shadow-sm space-y-4">
                        <div className="flex items-center gap-2 mb-4 border-b border-gray-100 dark:border-white/10 pb-3">
                            <KeyRound className="text-gray-400" size={20} />
                            <h3 className="font-bold text-lg dark:text-white">Credenciales SUNAT (Usuario SOL)</h3>
                        </div>

                        <div>
                            <label className="text-xs font-bold text-gray-500 uppercase mb-1 block">Usuario SOL Secundario</label>
                            <input name="UsuarioSOL" required value={form.UsuarioSOL} onChange={handleChange}
                                   className="w-full p-2 border rounded-lg bg-gray-50 dark:bg-black/50 dark:border-white/20 dark:text-white focus:ring-2 focus:ring-blue-500 outline-none" />
                        </div>
                        <div>
                            <label className="text-xs font-bold text-gray-500 uppercase mb-1 block">Clave SOL</label>
                            <input type="password" name="ClaveSOL" required value={form.ClaveSOL} onChange={handleChange} placeholder="••••••••"
                                   className="w-full p-2 border rounded-lg bg-gray-50 dark:bg-black/50 dark:border-white/20 dark:text-white focus:ring-2 focus:ring-blue-500 outline-none" />
                        </div>
                        <div>
                            <label className="text-xs font-bold text-gray-500 uppercase mb-1 block">Entorno de Emisión</label>
                            <select name="EntornoSUNAT" value={form.EntornoSUNAT} onChange={handleChange}
                                    className="w-full p-2 border rounded-lg bg-gray-50 dark:bg-black/50 dark:border-white/20 dark:text-white focus:ring-2 focus:ring-blue-500 outline-none">
                                <option value={0}>Entorno de Pruebas (BETA SUNAT)</option>
                                <option value={1}>Entorno de Producción (OFICIAL)</option>
                            </select>
                        </div>
                    </div>

                    {/* CERTIFICADO DIGITAL */}
                    <div className="bg-white dark:bg-[#111] rounded-xl border border-gray-200 dark:border-white/10 p-6 shadow-sm space-y-4">
                        <div className="flex items-center gap-2 mb-4 border-b border-gray-100 dark:border-white/10 pb-3">
                            <FileKey2 className="text-gray-400" size={20} />
                            <h3 className="font-bold text-lg dark:text-white">Certificado Digital (.p12 / .pem)</h3>
                        </div>

                        <div>
                            <label className="text-xs font-bold text-gray-500 uppercase mb-1 block">Actualizar Archivo Certificado</label>
                            <div className="flex items-center gap-3">
                                <label className="flex-1 cursor-pointer bg-gray-50 hover:bg-gray-100 dark:bg-black/50 dark:hover:bg-white/5 border border-dashed border-gray-300 dark:border-white/20 rounded-lg p-3 text-center transition-colors">
                                    <input type="file" accept=".p12,.pem,.pfx" onChange={handleFileChange} className="hidden" />
                                    <div className="flex items-center justify-center gap-2 text-sm text-gray-500 dark:text-gray-400">
                                        <UploadCloud size={18} />
                                        {certificadoFile ? certificadoFile.name : 'Clic para subir nuevo certificado'}
                                    </div>
                                </label>
                            </div>
                            <p className="text-[10px] text-gray-400 mt-1">Déjalo en blanco si ya tienes uno subido y no deseas cambiarlo.</p>
                        </div>
                        <div>
                            <label className="text-xs font-bold text-gray-500 uppercase mb-1 block">Contraseña del Certificado</label>
                            <input type="password" name="CertificadoPassword" value={form.CertificadoPassword} onChange={handleChange} placeholder="••••••••"
                                   className="w-full p-2 border rounded-lg bg-gray-50 dark:bg-black/50 dark:border-white/20 dark:text-white focus:ring-2 focus:ring-blue-500 outline-none" />
                        </div>
                    </div>
                </div>

            </form>
        </div>
    );
};

export default ConfiguracionSUNAT;