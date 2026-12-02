<?php
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Headers: Content-Type");
header("Content-Type: application/json; charset=UTF-8");

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    exit(0);
}

require_once __DIR__ . '/vendor/autoload.php';
require_once __DIR__ . '/config/Database.php';
require_once __DIR__ . '/models/usuario.php';

use Models\Usuario;


$data = json_decode(file_get_contents("php://input"), true);
$usuario = $data['usuario'] ?? '';
$password = $data['password'] ?? ''; // Contraseña en texto plano (ej: "123")

try {
    $passwordHash = hash('sha256', $password);

    $modelo = new Usuario();
    $resultado = $modelo->verificarCredenciales($usuario, $passwordHash);
    if ($resultado) {
        echo json_encode([
            "success" => true,
            "message" => "Acceso concedido",
            "user_data" => $resultado // Aquí van los datos que devolvió el SP
        ]);
    } else {
        echo json_encode([
            "success" => false,
            "message" => "Usuario o contraseña incorrectos"
        ]);
    }

} catch (Exception $e) {
    echo json_encode([
        "success" => false,
        "message" => "Error del servidor: " . $e->getMessage()
    ]);
}
?>