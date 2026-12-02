<?php
ini_set('display_errors', 0);
error_reporting(E_ALL);
header("Access-Control-Allow-Origin: *");
header("Content-Type: application/json; charset=UTF-8");
header("Access-Control-Allow-Methods: GET, POST, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type, Access-Control-Allow-Headers, Authorization, X-Requested-With");

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit();
}

use Models\Taller;

try {
    $modeloPath = __DIR__ . '/models/Taller.php';

    if (!file_exists($modeloPath)) {
        throw new Exception("No se encuentra el archivo: " . $modeloPath);
    }

    require_once $modeloPath;

    if (!class_exists('Models\Taller')) {
        throw new Exception("La clase Models\Taller no se cargó.");
    }

    $taller = new Taller();
    $method = $_SERVER['REQUEST_METHOD'];
    if ($method === 'GET') {
        if (isset($_GET['accion']) && $_GET['accion'] === 'estados') {
            $datos = $taller->listarEstados();
        } else {
            $datos = $taller->listarTickets();
        }

        echo json_encode(['success' => true, 'data' => $datos]);
    }

    elseif ($method === 'POST') {
        $input = json_decode(file_get_contents("php://input"), true);

        if (!$input && !empty($_POST)) {
            $input = $_POST;
        }

        if (isset($input['id']) && isset($input['estado'])) {
            if (empty($input['idUsuario'])) {
                http_response_code(400);
                echo json_encode(['success' => false, 'message' => 'Sesión no válida: falta el usuario.']);
                exit;
            }

            $id = $input['id'];
            $diagnostico = $input['diagnostico'] ?? '';
            $costo = $input['costo'] ?? 0;
            $estado = $input['estado'];
            $idUsuario = $input['idUsuario'];

            if ($taller->actualizarTicket($id, $diagnostico, $costo, $estado, $idUsuario)) {
                echo json_encode(['success' => true, 'message' => 'Actualizado correctamente']);
            } else {
                echo json_encode(['success' => false, 'message' => 'Error al guardar en BD']);
            }
        } else {
            echo json_encode(['success' => false, 'message' => 'Datos incompletos']);
        }
    } else {
        throw new Exception("Método no permitido");
    }

} catch (Exception $e) {
    http_response_code(500);
    echo json_encode([
        'success' => false,
        'message' => 'Error: ' . $e->getMessage()
    ]);
}
