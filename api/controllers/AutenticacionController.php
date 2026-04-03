<?php
namespace Controllers;

use Models\Usuario;

class AutenticacionController {

    public function iniciarSesion() {
        // 1. Recibir datos
        $datos = json_decode(file_get_contents("php://input"));

        if(!isset($datos->usuario) || !isset($datos->password)) {
            echo json_encode(["exito" => false, "mensaje" => "Datos incompletos"]);
            return;
        }

        // 2. Cifrar la contraseña a SHA256 antes de enviarla
        // Esto genera el hash "8d969eef..."
        $passwordHash = hash('sha256', $datos->password);

        // 3. Consultar al Modelo
        $modeloUsuario = new Usuario();
        $usuarioEncontrado = $modeloUsuario->verificarCredenciales($datos->usuario, $passwordHash);

        // 4. Responder
        if($usuarioEncontrado) {
            echo json_encode([
                "exito" => true,
                "mensaje" => "Bienvenido al sistema",
                "datos" => $usuarioEncontrado
            ]);
        } else {
            echo json_encode([
                "exito" => false,
                "mensaje" => "Usuario o contraseña incorrectos"
            ]);
        }
    }
}
