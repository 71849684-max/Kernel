<?php
namespace Models;

// Usamos __DIR__ para asegurar la ruta relativa correcta desde 'models' hacia 'config'
require_once __DIR__ . '/../config/Database.php';

use Config\Database;
use PDO;

class Personal {
    private $conn;

    public function __construct() {
        $database = new Database();
        $this->conn = $database->connect();
    }

    public function listar() {
        $query = "EXEC uspGestionarPersonal @Accion = 'LISTAR'";
        $stmt = $this->conn->prepare($query);
        $stmt->execute();
        return $stmt->fetchAll(PDO::FETCH_ASSOC);
    }

    public function listarCargos() {
        $query = "EXEC uspGestionarPersonal @Accion = 'CARGOS'";
        $stmt = $this->conn->prepare($query);
        $stmt->execute();
        return $stmt->fetchAll(PDO::FETCH_ASSOC);
    }

    public function registrar($nombres, $apellidos, $telefono, $email, $idCargo) {
        $query = "EXEC uspGestionarPersonal @Accion = 'REGISTRAR', @Nombres = :nom, @Apellidos = :ape, @Telefono = :tel, @Email = :email, @IdCargo = :cargo";
        $stmt = $this->conn->prepare($query);
        $stmt->bindParam(':nom', $nombres);
        $stmt->bindParam(':ape', $apellidos);
        $stmt->bindParam(':tel', $telefono);
        $stmt->bindParam(':email', $email);
        $stmt->bindParam(':cargo', $idCargo);
        return $stmt->execute();
    }

    public function actualizar($id, $nombres, $apellidos, $telefono, $email, $idCargo) {
        $query = "EXEC uspGestionarPersonal @Accion = 'EDITAR', @IdEmpleado = :id, @Nombres = :nom, @Apellidos = :ape, @Telefono = :tel, @Email = :email, @IdCargo = :cargo";
        $stmt = $this->conn->prepare($query);
        $stmt->bindParam(':id', $id);
        $stmt->bindParam(':nom', $nombres);
        $stmt->bindParam(':ape', $apellidos);
        $stmt->bindParam(':tel', $telefono);
        $stmt->bindParam(':email', $email);
        $stmt->bindParam(':cargo', $idCargo);
        return $stmt->execute();
    }

    public function eliminar($id) {
        $query = "EXEC uspGestionarPersonal @Accion = 'ELIMINAR', @IdEmpleado = :id";
        $stmt = $this->conn->prepare($query);
        $stmt->bindParam(':id', $id);
        return $stmt->execute();
    }
}
?>