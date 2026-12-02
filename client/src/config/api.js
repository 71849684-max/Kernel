// URL base de la API.
// En producción (Laragon) se sirve en /api dentro del mismo dominio.
// En desarrollo, Vite redirige /api al servidor configurado en vite.config.js.
// Se puede sobreescribir creando client/.env con VITE_API_URL=http://mi-servidor/api
const API_BASE_POR_DEFECTO = '/api';

export const API_BASE = (import.meta.env.VITE_API_URL || API_BASE_POR_DEFECTO).replace(/\/+$/, '');

/**
 * Construye una URL absoluta contra la API.
 * apiUrl('/api_clientes.php') -> /api/api_clientes.php
 */
export const apiUrl = (ruta = '') => {
    if (!ruta) return API_BASE;
    return `${API_BASE}${ruta.startsWith('/') ? ruta : `/${ruta}`}`;
};
