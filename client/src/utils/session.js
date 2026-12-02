export const CLAVE_SESION = 'usuario_activo';

const buscarClave = (usuario, patron) =>
    Object.keys(usuario).find((clave) => patron.test(clave));

/**
 * Devuelve el usuario autenticado normalizado.
 * El SP de login puede devolver las columnas en distinto formato
 * (ID_USUARIO, IdUsuario, id_usuario, Cargo, CARGO...), así que normalizamos.
 */
export function getUsuarioSesion() {
    try {
        const guardado = localStorage.getItem(CLAVE_SESION);
        if (!guardado) return null;

        const usuario = JSON.parse(guardado);
        if (!usuario || typeof usuario !== 'object') return null;

        const claveId =
            buscarClave(usuario, /^id$/i) ||
            buscarClave(usuario, /^id_?usuario$/i) ||
            buscarClave(usuario, /^usuario_?id$/i);

        const claveCargo = buscarClave(usuario, /^cargo$/i);
        const id = Number(claveId ? usuario[claveId] : NaN);

        return {
            ...usuario,
            id: Number.isFinite(id) && id > 0 ? id : null,
            Cargo: claveCargo ? usuario[claveCargo] : null,
            empNombres: usuario.empNombres ?? usuario.NombreEmpleado ?? usuario.Usuario ?? '',
            empApellidos: usuario.empApellidos ?? ''
        };
    } catch {
        return null;
    }
}

export function getIdUsuario() {
    return getUsuarioSesion()?.id ?? null;
}

export function cerrarSesion() {
    localStorage.removeItem(CLAVE_SESION);
}
