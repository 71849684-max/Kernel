<?php
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Headers: Content-Type, Access-Control-Allow-Headers, Authorization, X-Requested-With");
header("Content-Type: application/json; charset=UTF-8");
header("Access-Control-Allow-Methods: GET, POST, OPTIONS");

// Manejo del preflight de CORS
if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit();
}

require_once __DIR__ . '/models/Caja.php';
use Models\Caja;

$modelo = new Caja();
$method = $_SERVER['REQUEST_METHOD'];
$data = json_decode(file_get_contents("php://input"), true);

function validarCobro($datos) {
    if (empty($datos['id']) || !is_numeric($datos['id'])) {
        return "El ID del ticket es inválido.";
    }
    if (empty($datos['metodoPago']) || !preg_match("/^[a-zA-Z0-9\s\/]+$/", $datos['metodoPago'])) {
        return "Método de pago inválido. Contiene caracteres no permitidos.";
    }
    if (empty($datos['idUsuario']) || !is_numeric($datos['idUsuario'])) {
        return "Falta identificar al usuario en caja.";
    }
    if (!isset($datos['tipoComprobante']) || !in_array($datos['tipoComprobante'], ['00', '01', '03'])) {
        return "El tipo de comprobante seleccionado no es válido.";
    }
    if (!isset($datos['incluyeIGV'])) {
        return "Debe especificar si el precio incluye o no el IGV.";
    }

    return null;
}

try {
    // --- GET: BUSCAR TICKET ---
    if ($method === 'GET') {
        if (!isset($_GET['codigo']) || empty(trim($_GET['codigo']))) {
            echo json_encode(["success" => false, "message" => "Ingrese un código de ticket válido."]);
            exit;
        }

        $codigo = trim($_GET['codigo']);
        $ticket = $modelo->buscarTicket($codigo);

        if ($ticket) {
            $ticket['costoTotal'] = (float)$ticket['costoTotal'];
            $ticket['adelanto'] = (float)$ticket['adelanto'];
            $ticket['saldo'] = (float)$ticket['saldo'];
            $ticket['estado'] = (int)$ticket['estado'];

            echo json_encode(["success" => true, "data" => $ticket]);
        } else {
            echo json_encode(["success" => false, "message" => "No se encontró ningún ticket con el código: " . $codigo]);
        }
    }
    elseif ($method === 'POST') {
        $error = validarCobro($data);
        if ($error) {
            echo json_encode(["success" => false, "message" => $error]);
            exit;
        }
        $incluyeIGV = $data['incluyeIGV'] ? 1 : 0;
        $tipoComprobante = $data['tipoComprobante'];
        $resultado = $modelo->procesarEntrega($data['id'], $data['idUsuario'], $data['metodoPago'], $incluyeIGV, $tipoComprobante);

        if ($resultado && isset($resultado['success']) && $resultado['success'] == 1) {

            if ($tipoComprobante === '01' || $tipoComprobante === '03') {
                $mensajeExtra = " (Pendiente de generar XML SUNAT)";
            } else {
                $mensajeExtra = " (Ticket de Control Interno)";
            }

            echo json_encode(["success" => true, "message" => $resultado['message'] . $mensajeExtra]);
        } else {
            echo json_encode(["success" => false, "message" => "Error al procesar la entrega: " . ($resultado['message'] ?? 'Error desconocido en BD')]);
        }
    }

    else {
        echo json_encode(["success" => false, "message" => "Método HTTP no permitido."]);
    }

} catch (Exception $e) {
    http_response_code(500);
    echo json_encode(["success" => false, "message" => "Server Error: " . $e->getMessage()]);
}