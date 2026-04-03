<?php
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Headers: Content-Type");
header("Content-Type: application/json; charset=UTF-8");
header("Access-Control-Allow-Methods: GET, OPTIONS");

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') { exit(); }

require_once __DIR__ . '/models/Panel.php';
use Models\Panel;

$modelo = new Panel();

try {
    if ($_SERVER['REQUEST_METHOD'] === 'GET') {
        $data = $modelo->obtenerDashboard();

        if ($data) {
            echo json_encode(["success" => true, "data" => $data]);
        } else {
            echo json_encode(["success" => false, "message" => "No se pudieron cargar los datos del dashboard."]);
        }
    } else {
        echo json_encode(["success" => false, "message" => "Método no soportado"]);
    }
} catch (Exception $e) {
    http_response_code(500);
    echo json_encode(["success" => false, "message" => "Server Error: " . $e->getMessage()]);
}
