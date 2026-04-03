<?php
namespace Models;
require_once __DIR__ . '/../config/Database.php';

use Config\Database;
use PDO;

class Acceso {
    private $conn;

    public function __construct() {
        $database = new Database();
        $this->conn = $database->connect();
    }

    public function listar() {
        $query = "EXEC uspGestionarUsuarios @Accion = 'LISTAR'";
        $stmt = $this->conn->prepare($query);
        $stmt->execute();
        return $stmt->fetchAll(PDO::FETCH_ASSOC);
    }

    public function crear($usuario, $passwordHash, $idEmpleado, $palabraRecuperacion) {
        $query = "EXEC uspGestionarUsuarios @Accion = 'CREAR', @Usuario = :user, @Contrasena = :pass, @IdEmpleado = :emp, @PalabraRecup = :recup";
        $stmt = $this->conn->prepare($query);

        $stmt->bindParam(':user', $usuario);
        $stmt->bindParam(':pass', $passwordHash);
        $stmt->bindParam(':emp', $idEmpleado);
        $stmt->bindParam(':recup', $palabraRecuperacion);

        return $stmt->execute();
    }

    public function editar($idUsuario, $usuario, $passwordHash, $palabraRecuperacion, $estado) {
        // Nota: @Contrasena puede ser NULL en el SP si no se quiere cambiar
        $query = "EXEC uspGestionarUsuarios @Accion = 'EDITAR', @IdUsuario = :id, @Usuario = :user, @Contrasena = :pass, @PalabraRecup = :recup, @Estado = :estado";
        $stmt = $this->conn->prepare($query);

        $stmt->bindParam(':id', $idUsuario);
        $stmt->bindParam(':user', $usuario);
        $stmt->bindParam(':pass', $passwordHash);
        $stmt->bindParam(':recup', $palabraRecuperacion);
        $stmt->bindParam(':estado', $estado);

        return $stmt->execute();
    }

    public function eliminar($idUsuario) {
        $query = "EXEC uspGestionarUsuarios @Accion = 'ELIMINAR', @IdUsuario = :id";
        $stmt = $this->conn->prepare($query);
        $stmt->bindParam(':id', $idUsuario);
        return $stmt->execute();
    }
}
?>