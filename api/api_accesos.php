<?php
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Headers: Content-Type, Access-Control-Allow-Headers, Authorization, X-Requested-With");
header("Content-Type: application/json; charset=UTF-8");
header("Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS");

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') { http_response_code(200); exit(); }

require_once __DIR__ . '/models/Acceso.php';
use Models\Acceso;

$modelo = new Acceso();
$method = $_SERVER['REQUEST_METHOD'];
$data = json_decode(file_get_contents("php://input"), true);

// --- VALIDACIÓN DE SEGURIDAD ---
function validarDatos($datos, $esEdicion = false) {
    // 1. Usuario: Solo letras, números y guiones bajos (sin espacios)
    if (!empty($datos['usuario']) && !preg_match("/^[a-zA-Z0-9_]+$/", $datos['usuario'])) {
        return "El usuario solo puede contener letras, números y guiones bajos (sin espacios).";
    }

    // 2. Contraseña: Mínimo 4 caracteres (obligatoria al crear)
    if (!$esEdicion && (empty($datos['password']) || strlen($datos['password']) < 4)) {
        return "La contraseña debe tener al menos 4 caracteres.";
    }

    // 3. Palabra de recuperación: Solo alfanuméricos simples
    if (!empty($datos['palabraRecuperacion']) && !preg_match("/^[a-zA-Z0-9\s]+$/", $datos['palabraRecuperacion'])) {
        return "La palabra de recuperación contiene caracteres inválidos.";
    }

    return null;
}

try {
    if ($method === 'GET') {
        $res = $modelo->listar();
        echo json_encode(["success" => true, "data" => $res]);
    }

    elseif ($method === 'POST') {
        $error = validarDatos($data, false);
        if ($error) { echo json_encode(["success" => false, "message" => $error]); exit; }

        // Hash SHA256 antes de guardar
        $passHash = hash('sha256', $data['password']);

        if ($modelo->crear($data['usuario'], $passHash, $data['idEmpleado'], $data['palabraRecuperacion'])) {
            echo json_encode(["success" => true, "message" => "Usuario creado correctamente"]);
        } else {
            echo json_encode(["success" => false, "message" => "Error al crear (¿El usuario ya existe?)"]);
        }
    }

    elseif ($method === 'PUT') {
        $error = validarDatos($data, true);
        if ($error) { echo json_encode(["success" => false, "message" => $error]); exit; }

        // Si el password viene vacío, enviamos NULL para no cambiarlo
        $passHash = !empty($data['password']) ? hash('sha256', $data['password']) : null;

        if ($modelo->editar($data['idUsuario'], $data['usuario'], $passHash, $data['palabraRecuperacion'], $data['estado'])) {
            echo json_encode(["success" => true, "message" => "Usuario actualizado correctamente"]);
        } else {
            echo json_encode(["success" => false, "message" => "Error al actualizar"]);
        }
    }

    elseif ($method === 'DELETE') {
        $id = $_GET['id'] ?? null;
        if ($id && $modelo->eliminar($id)) {
            echo json_encode(["success" => true, "message" => "Usuario eliminado correctamente"]);
        } else {
            echo json_encode(["success" => false, "message" => "Error al eliminar"]);
        }
    }

} catch (Exception $e) {
    http_response_code(500);
    echo json_encode(["success" => false, "message" => "Server Error: " . $e->getMessage()]);
}
?>