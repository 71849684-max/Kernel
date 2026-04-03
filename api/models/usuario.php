<?php
namespace Models;

use Config\Database;
use PDO;

class Usuario {
    private $conn;

    public function __construct() {
        $database = new Database();
        $this->conn = $database->connect();
    }

    // Ahora pedimos usuario y contraseña para enviarlos al SP
    public function verificarCredenciales($usuario, $passwordHash) {
        // Llamada al SP con 2 parámetros
        $query = "EXEC uspIniciarSesion @Usuario = :usuario, @Contrasena = :password";

        $stmt = $this->conn->prepare($query);

        // Limpieza de seguridad
        $usuario = htmlspecialchars(strip_tags($usuario));
        $passwordHash = htmlspecialchars(strip_tags($passwordHash));

        $stmt->bindParam(':usuario', $usuario);
        $stmt->bindParam(':password', $passwordHash);

        try {
            $stmt->execute();
            // Si hay resultado, el login es correcto. Si no, devuelve false.
            return $stmt->fetch(PDO::FETCH_ASSOC);
        } catch(\PDOException $e) {
            return null;
        }
    }
}
