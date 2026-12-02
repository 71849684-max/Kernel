<?php
// Cabeceras CORS (Permisos para que React entre después)
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Headers: Content-Type, Access-Control-Allow-Headers, Authorization, X-Requested-With");
header("Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS");

// Si es una petición OPTIONS (pre-vuelo del navegador), terminamos aquí
if (($_SERVER['REQUEST_METHOD'] ?? '') == 'OPTIONS') {
    http_response_code(200);
    exit();
}

require __DIR__ . '/vendor/autoload.php';

// Importamos el controlador
use Controllers\AutenticacionController;

// Obtener la ruta que se está pidiendo (Ej: /login)
$uri_peticion = $_SERVER['REQUEST_URI'] ?? '/';
$ruta = parse_url($uri_peticion, PHP_URL_PATH);

// ROUTER: Decide qué hacer según la ruta
switch ($ruta) {
    case '/login':
        if ($_SERVER['REQUEST_METHOD'] === 'POST') {
            $auth = new AutenticacionController();
            $auth->iniciarSesion();
        } else {
            http_response_code(405); // Método no permitido
            echo json_encode(["mensaje" => "Método no permitido, usa POST"]);
        }
        break;

    default:
        // Si la ruta no existe o es la raíz, sale esto
        echo json_encode(["mensaje" => "API Kernel Funcionando (Ruta no encontrada)"]);
        break;
}