# Kernel - Sistema de ingreso y salida de equipos tecnológicos

Sistema web para taller de equipos tecnológicos: recepción, taller, caja, historial de clientes,
personal, accesos y configuración de SUNAT.

## Stack

| Capa | Tecnología |
| --- | --- |
| Servidor web | Laragon (Apache 2.4) |
| Backend | PHP 8.4 + PDO MySQL |
| Base de datos | MySQL 8.4 (Laragon) |
| Frontend | React 19 + Vite 7 + Tailwind 4 |
| Cliente de BD | DBeaver / phpMyAdmin |

## Puesta en marcha

### 1. Levantar Laragon

Abre Laragon y pulsa **Start All** (MySQL + Apache). El proyecto ya está en `C:\laragon\www\Kernel`.

### 2. Crear/restaurar la base de datos

El esquema completo (tablas, datos iniciales y 18 procedimientos almacenados) está en
`api/database/kernel_db.sql`.

```powershell
& "C:\laragon\bin\mysql\mysql-8.4.3-winx64\bin\mysql.exe" `
  --default-character-set=utf8mb4 -u root `
  -e "source C:/laragon/www/Kernel/api/database/kernel_db.sql"
```

> ⚠️ El script elimina y recrea las tablas de `kernel_db`. Úsalo para instalar o resetear.
> El parámetro `--default-character-set=utf8mb4` es obligatorio en Windows para que los acentos
> (Técnico, Reparación, etc.) se guarden correctamente.

### 3. Backend

```powershell
cd C:\laragon\www\Kernel\api
composer install
```

La configuración está en `api/.env` (no se versiona). Si no existe:

```powershell
Copy-Item .env.example .env
```

Si MySQL está en otro equipo o usa otras credenciales, ajusta `DB_HOST`, `DB_PORT`,
`DB_DATABASE`, `DB_USERNAME` y `DB_PASSWORD`.

### 4. Frontend

```powershell
cd C:\laragon\www\Kernel\client
npm install
npm run build
```

El build queda en `client/dist`, que es lo que sirve Apache.

### 5. Abrir el sistema

- **http://localhost:8080** (recomendado, funciona sin tocar el archivo `hosts`)
- **http://kernel.test** (si Laragon agregó el dominio; requiere `127.0.0.1 kernel.test` en `hosts`)

Credenciales iniciales:

| Campo | Valor |
| --- | --- |
| Usuario | `admin` |
| Contraseña | `123456` |
| Cargo | Administrador |

> Cambia la contraseña desde **Control de Accesos** al terminar la instalación.

## Base de datos y DBeaver

| Dato | Valor |
| --- | --- |
| Motor | MySQL 8.4 |
| Host | `127.0.0.1` |
| Puerto | `3306` |
| Base | `kernel_db` |
| Usuario app | `kernel` |
| Contraseña app | `kernel123` |
| Usuario admin MySQL | `root` (sin contraseña en Laragon por defecto) |

En DBeaver: **Nueva conexión → MySQL**, pega esos datos y prueba la conexión.
El script SQL se puede ejecutar directamente desde DBeaver (SQL Editor → abrir
`api/database/kernel_db.sql` → ejecutar).

Para resetear la base:

```powershell
& "C:\laragon\bin\mysql\mysql-8.4.3-winx64\bin\mysql.exe" `
  --default-character-set=utf8mb4 -u root `
  -e "source C:/laragon/www/Kernel/api/database/kernel_db.sql"
```

## Cómo se sirve la aplicación

```
http://localhost:8080/          -> SPA React (client/dist)
http://localhost:8080/assets/*  -> JS/CSS/imágenes del build
http://localhost:8080/api/*     -> API PHP (carpeta api/)
```

- `kernel-app.conf` (en `C:\laragon\etc\apache2\sites-enabled`) define el puerto 8080.
- El `.htaccess` de la raíz redirige las rutas de React a `client/dist/index.html`
  y bloquea `.git`, `.env`, `vendor`, `database`, `src`, `.rar`, etc.
- Laragon puede generar automáticamente el vhost `kernel.test` apuntando a la raíz del
  proyecto; el mismo `.htaccess` hace que funcione sin configuración adicional.

## Desarrollo con recarga en caliente

```powershell
cd client
npm run dev
```

Abre `http://localhost:5173`. Vite redirige `/api` a `http://127.0.0.1:8080` (ver `vite.config.js`),
así que Apache y MySQL deben estar corriendo.

## Estructura

```
api/
  config/Database.php        Conexión PDO MySQL + carga de .env
  controllers/               Controlador de autenticación (router alterno)
  database/kernel_db.sql     Esquema completo + datos iniciales + SPs
  models/                    Acceso a datos vía procedimientos almacenados
  reportes/                  Impresión de tickets y PDF
  sunat/                     Generación/firma/envío de comprobantes (XML)
  api_*.php                  Endpoints REST
  login_api.php              Login
client/
  src/config/api.js          URL base de la API ( /api )
  src/utils/session.js       Sesión normalizada (id de usuario y cargo)
  src/pages/                 Pantallas del sistema
  public/.htaccess           Fallback de rutas de React
  dist/                      Build servido por Apache
docs/                        Notas de hardening y backlog
```

## Endpoints principales

| Endpoint | Métodos | Descripción |
| --- | --- | --- |
| `login_api.php` | POST | Autenticación |
| `api_personal.php` | GET/POST/PUT/DELETE | Personal y cargos |
| `api_accesos.php` | GET/POST/PUT/DELETE | Usuarios del sistema |
| `api_clientes.php` | GET/POST/PUT/DELETE | Clientes + consulta DNI/RUC |
| `api_recepciones.php` | GET/POST | Catálogos y registro de recepción |
| `api_taller.php` | GET/POST | Tickets, estados y diagnóstico |
| `api_caja.php` | GET/POST | Búsqueda de ticket, cobro y entrega |
| `api_history.php` | GET | Historial por DNI/RUC |
| `api_dashboard.php` | GET | Indicadores y alertas |
| `api_configuracion.php` | GET/POST/PUT/DELETE | Tipos, marcas, accesorios, cargos y estados |
| `api_sunat_config.php` | GET/POST | Configuración SUNAT y certificado |
| `reportes/*.php` | GET | Ticket de recepción, PDF y ticket de caja |

## Notas de seguridad

- `api/.env` no se versiona.
- `vendor/`, certificados `.pfx`, `node_modules` y `dist` están ignorados por git.
- El `.htaccess` bloquea el acceso HTTP a `.git`, `.env`, `vendor`, `database`, `src` y `.rar`.
- El `idUsuario` de recepción, taller y caja sale de la sesión real.
- Las rutas `/dashboard/*` están protegidas por `ProtectedRoute`.

## Pendientes conocidos

- Emisión real de boletas/facturas ante SUNAT (hoy se registra el comprobante interno; el XML
  queda pendiente).
- Endurecer CORS y unificar el manejo de errores de todos los endpoints.
- El router `api/index.php` (`/login`) es legado; el frontend usa `login_api.php`.
- Agregar pruebas automatizadas del flujo login → recepción → taller → caja.
