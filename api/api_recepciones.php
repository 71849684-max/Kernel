<?php
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Headers: Content-Type");
header("Content-Type: application/json; charset=UTF-8");

require_once __DIR__ . '/models/Recepcion.php';
use Models\Recepcion;

$recepcion = new Recepcion();
$method = $_SERVER['REQUEST_METHOD'];
if ($method === 'GET') {
    $op = $_GET['op'] ?? '';
    if ($op === 'catalogos') {
        try {
            $tipos = $recepcion->listarTipos();
            $marcas = $recepcion->listarMarcas();
            $accesorios = $recepcion->listarAccesoriosCatalog();
            echo json_encode(["success" => true, "data" => ["tipos" => $tipos, "marcas" => $marcas, "accesorios" => $accesorios]]);
        } catch (Exception $e) {
            echo json_encode(["success" => false, "message" => $e->getMessage()]);
        }
    }
}

elseif ($method === 'POST') {
    $data = json_decode(file_get_contents("php://input"), true);
    if (empty($data['idUsuario'])) {
        http_response_code(400);
        echo json_encode([
            "success" => false,
            "message" => "Sesión no válida: falta el usuario que registra la recepción."
        ]);
        exit;
    }

    $respuesta = $recepcion->registrarCompleto($data);
    if ($respuesta['success']) {
        echo json_encode([
            "success" => true,
            "message" => $respuesta['message'],
            "ticket" => $respuesta['ticket'] ?? null
        ]);
    } else {
        echo json_encode([
            "success" => false,
            "message" => $respuesta['message']
        ]);
    }
}