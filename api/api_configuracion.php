<?php
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Headers: Content-Type, Access-Control-Allow-Headers, Authorization, X-Requested-With");
header("Content-Type: application/json; charset=UTF-8");
header("Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS");

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit();
}

require_once __DIR__ . '/models/Configuracion.php';
use Models\Configuracion;

$modelo = new Configuracion();
$method = $_SERVER['REQUEST_METHOD'];

$data = json_decode(file_get_contents("php://input"), true);

$entidad = $_GET['entidad'] ?? ($data['entidad'] ?? null);

$entidadesValidas = ['MARCA', 'TIPO', 'ACCESORIO', 'CARGO', 'ESTADO'];

if (!$entidad || !in_array($entidad, $entidadesValidas)) {
    echo json_encode([
        "success" => false,
        "message" => "Entidad no válida o no especificada. Use: " . implode(", ", $entidadesValidas)
    ]);
    exit;
}
try {
    if ($method === 'GET') {
        $res = $modelo->listar($entidad);
        echo json_encode(["success" => true, "data" => $res]);
    }
    elseif ($method === 'POST') {
        if (empty($data['nombre'])) {
            echo json_encode(["success" => false, "message" => "El campo 'nombre' es obligatorio."]);
            exit;
        }
        $color = isset($data['color']) ? $data['color'] : null;

        if ($modelo->guardar($entidad, $data['nombre'], $color)) {
            echo json_encode(["success" => true, "message" => "Registro guardado correctamente."]);
        } else {
            echo json_encode(["success" => false, "message" => "Error al guardar. Verifique si ya existe."]);
        }
    }
    elseif ($method === 'PUT') {
        if (empty($data['id']) || empty($data['nombre'])) {
            echo json_encode(["success" => false, "message" => "Faltan datos (ID y Nombre) para editar."]);
            exit;
        }

        // Capturamos el color si viene
        $color = isset($data['color']) ? $data['color'] : null;

        if ($modelo->editar($entidad, $data['id'], $data['nombre'], $color)) {
            echo json_encode(["success" => true, "message" => "Registro actualizado correctamente."]);
        } else {
            echo json_encode(["success" => false, "message" => "Error al actualizar el registro."]);
        }
    }
    elseif ($method === 'DELETE') {
        $id = $_GET['id'] ?? null;

        if (!$id) {
            echo json_encode(["success" => false, "message" => "Se requiere el ID para eliminar."]);
            exit;
        }

        if ($modelo->eliminar($entidad, $id)) {
            echo json_encode(["success" => true, "message" => "Registro eliminado correctamente."]);
        } else {
            echo json_encode(["success" => false, "message" => "Error al eliminar. Puede que esté en uso."]);
        }
    }

} catch (Exception $e) {
    http_response_code(500);
    echo json_encode(["success" => false, "message" => "Server Error: " . $e->getMessage()]);
}
