<?php
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Headers: Content-Type, Access-Control-Allow-Headers, Authorization, X-Requested-With");
header("Content-Type: application/json; charset=UTF-8");
header("Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS");

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') { http_response_code(200); exit(); }

require_once __DIR__ . '/models/Personal.php';
use Models\Personal;

$modelo = new Personal();
$method = $_SERVER['REQUEST_METHOD'];
$data = json_decode(file_get_contents("php://input"), true);

// --- FUNCIÓN DE VALIDACIÓN ---
function validarDatos($datos) {
    // 1. Validar Nombres y Apellidos (Solo letras y espacios, incluye tildes y ñ)
    $patronTexto = "/^[a-zA-ZáéíóúÁÉÍÓÚñÑ\s]+$/";

    if (!empty($datos['nombres']) && !preg_match($patronTexto, $datos['nombres'])) {
        return "El nombre solo debe contener letras y espacios.";
    }
    if (!empty($datos['apellidos']) && !preg_match($patronTexto, $datos['apellidos'])) {
        return "El apellido solo debe contener letras y espacios.";
    }

    // 2. Validar Teléfono (Solo números)
    if (!empty($datos['telefono']) && !ctype_digit($datos['telefono'])) {
        return "El teléfono solo debe contener números.";
    }

    // 3. Validar Email (Formato correcto)
    if (!empty($datos['email']) && !filter_var($datos['email'], FILTER_VALIDATE_EMAIL)) {
        return "El formato del correo electrónico no es válido.";
    }

    return null; // Todo correcto
}

try {
    if ($method === 'GET') {
        $op = $_GET['op'] ?? '';
        $res = ($op === 'cargos') ? $modelo->listarCargos() : $modelo->listar();
        echo json_encode(["success" => true, "data" => $res]);
    }

    elseif ($method === 'POST') {
        // Validamos antes de registrar
        $error = validarDatos($data);
        if ($error) {
            echo json_encode(["success" => false, "message" => $error]);
            exit;
        }

        if ($modelo->registrar($data['nombres'], $data['apellidos'], $data['telefono'], $data['email'], $data['idCargo'])) {
            echo json_encode(["success" => true, "message" => "Registrado correctamente"]);
        } else {
            echo json_encode(["success" => false, "message" => "Error al registrar"]);
        }
    }

    elseif ($method === 'PUT') {
        // Validamos antes de actualizar
        $error = validarDatos($data);
        if ($error) {
            echo json_encode(["success" => false, "message" => $error]);
            exit;
        }

        if ($modelo->actualizar($data['idEmpleado'], $data['nombres'], $data['apellidos'], $data['telefono'], $data['email'], $data['idCargo'])) {
            echo json_encode(["success" => true, "message" => "Actualizado correctamente"]);
        } else {
            echo json_encode(["success" => false, "message" => "Error al actualizar"]);
        }
    }

    elseif ($method === 'DELETE') {
        $id = $_GET['id'] ?? null;
        if ($id && $modelo->eliminar($id)) {
            echo json_encode(["success" => true, "message" => "Eliminado correctamente"]);
        } else {
            echo json_encode(["success" => false, "message" => "Error al eliminar"]);
        }
    }

} catch (Exception $e) {
    http_response_code(500);
    echo json_encode(["success" => false, "message" => "Server Error: " . $e->getMessage()]);
}
