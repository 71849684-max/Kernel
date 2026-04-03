# Backlog de Hardening (Priorizado)

Fecha base: 2026-04-03
Convencion:
- P0 = critico (bloquea salida)
- P1 = alto
- P2 = medio

## P0
- [ ] Mover secretos de `api/config/Database.php` a variables de entorno.
- [ ] Mover token de `api/api_clientes.php` a variables de entorno.
- [ ] Definir y aplicar estrategia de autenticacion/autorizacion en endpoints criticos.
- [ ] Corregir trazabilidad de usuario real (quitar `idUsuario: 1` hardcodeado).

## P1
- [ ] Endurecer CORS (eliminar `*` y usar lista de origenes permitidos por entorno).
- [ ] Estandarizar respuestas de error sin filtrar mensajes internos de excepcion.
- [ ] Corregir inconsistencia de storage (`usuario` vs `usuario_activo`) en frontend.
- [ ] Parametrizar URL de API en frontend (evitar `localhost` hardcodeado en paginas).

## P2
- [ ] Validacion robusta de carga de certificado en `api/api_sunat_config.php` (tipo, tamano, nombre seguro, permisos).
- [ ] Definir smoke tests de flujo completo (login -> recepcion -> taller -> caja).
- [ ] Documentar configuracion de entornos y checklist de release.

## Definicion de terminado (DoD)
- Ticket con cambio de codigo o configuracion aplicado.
- Validacion funcional manual minima completada.
- Riesgo residual registrado en el ticket.
- Evidencia de prueba o razon de no-ejecucion.

