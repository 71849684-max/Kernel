# Fase 0 - Preparacion de hardening

Estado: En progreso
Fecha: 2026-04-03

## Objetivo
Alinear alcance, prioridades y criterios de cierre antes de aplicar cambios tecnicos de seguridad y estabilidad.

## Checklist de Fase 0
- [ ] Crear rama de trabajo: `hardening/v1`
- [x] Definir alcance inicial por modulos
- [x] Definir criterios de aceptacion por fase
- [x] Crear backlog priorizado (P0/P1/P2)
- [x] Identificar riesgos y bloqueadores
- [ ] Aprobacion del plan por el responsable

## Alcance inicial (Sprint de hardening)
1. Autenticacion y sesion
   - `api/login_api.php`
   - `client/src/pages/Login.jsx`
   - `client/src/layouts/DashboardLayout.jsx`
2. Operaciones criticas con trazabilidad
   - `client/src/pages/ReceptionPage.jsx`
   - `client/src/pages/TallerPage.jsx`
   - `client/src/pages/CajaPage.jsx`
3. Endpoints con alto impacto
   - `api/api_personal.php`
   - `api/api_accesos.php`
   - `api/api_clientes.php`
   - `api/api_recepciones.php`
   - `api/api_caja.php`

## Fuera de alcance de esta fase
- Refactor UI/UX no relacionado a seguridad/estabilidad.
- Reescritura de procedimientos almacenados en SQL Server.

## Criterios de aceptacion para pasar a Fase 1
- Alcance acordado y congelado para el primer ciclo.
- Backlog con prioridades y definicion de terminado.
- Riesgos principales identificados con mitigacion inicial.

## Riesgos y bloqueadores actuales
- No se pudo ejecutar terminal desde la herramienta (limitacion del IDE), por lo que la creacion de rama queda como accion manual.
- No existe aun archivo centralizado de variables de entorno para `api`.
- Endpoints sin control de autorizacion consistente.

## Accion manual requerida
Ejecutar en PowerShell desde la raiz del repo:

```powershell
git checkout -b hardening/v1
```

