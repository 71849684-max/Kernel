<?php
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Headers: Content-Type, Access-Control-Allow-Headers, Authorization, X-Requested-With");
header("Content-Type: application/json; charset=UTF-8");
header("Access-Control-Allow-Methods: GET, OPTIONS");

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit();
}

require_once __DIR__ . '/models/Historial.php';
use Models\Historial;

$modelo = new Historial();
$method = $_SERVER['REQUEST_METHOD'];

try {
    if ($method === 'GET') {
        if (!isset($_GET['documento']) || empty(trim($_GET['documento']))) {
            echo json_encode(["success" => false, "message" => "Ingrese un número de documento válido."]);
            exit;
        }

        $documento = trim($_GET['documento']);

        // Validación básica: Solo números, entre 8 y 11 dígitos (DNI/RUC)
        if (!preg_match("/^[0-9]{8,11}$/", $documento)) {
            echo json_encode(["success" => false, "message" => "El documento debe contener entre 8 y 11 números."]);
            exit;
        }

        $data = $modelo->buscarPorDocumento($documento);

        if ($data) {
            echo json_encode(["success" => true, "data" => $data]);
        } else {
            echo json_encode(["success" => false, "message" => "No se encontraron registros para el cliente con documento: " . $documento]);
        }
    } else {
        echo json_encode(["success" => false, "message" => "Método no soportado"]);
    }

} catch (Exception $e) {
    http_response_code(500);
    echo json_encode(["success" => false, "message" => "Server Error: " . $e->getMessage()]);
}
