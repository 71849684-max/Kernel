<?php
namespace Models;

require_once __DIR__ . '/../config/Database.php';

use Config\Database;
use PDO;
use PDOException;

class Personal {
    private $conn;

    public function __construct() {
        $database = new Database();
        $this->conn = $database->connect();
    }

    public function listar() {
        $stmt = $this->conn->prepare(
            "CALL uspGestionarPersonal('LISTAR', NULL, NULL, NULL, NULL, NULL, NULL)"
        );
        $stmt->execute();
        $datos = $stmt->fetchAll(PDO::FETCH_ASSOC);
        $stmt->closeCursor();
        return $datos;
    }

    public function listarCargos() {
        $stmt = $this->conn->prepare(
            "CALL uspGestionarPersonal('CARGOS', NULL, NULL, NULL, NULL, NULL, NULL)"
        );
        $stmt->execute();
        $datos = $stmt->fetchAll(PDO::FETCH_ASSOC);
        $stmt->closeCursor();
        return $datos;
    }

    public function registrar($nombres, $apellidos, $telefono, $email, $idCargo) {
        $query = "CALL uspGestionarPersonal('REGISTRAR', NULL, :nom, :ape, :tel, :email, :cargo)";
        $stmt = $this->conn->prepare($query);
        $stmt->bindParam(':nom', $nombres);
        $stmt->bindParam(':ape', $apellidos);
        $stmt->bindParam(':tel', $telefono);
        $stmt->bindParam(':email', $email);
        $stmt->bindParam(':cargo', $idCargo);

        try {
            $resultado = $stmt->execute();
            $stmt->closeCursor();
            return $resultado;
        } catch (PDOException $e) {
            return false;
        }
    }

    public function actualizar($id, $nombres, $apellidos, $telefono, $email, $idCargo) {
        $query = "CALL uspGestionarPersonal('EDITAR', :id, :nom, :ape, :tel, :email, :cargo)";
        $stmt = $this->conn->prepare($query);
        $stmt->bindParam(':id', $id);
        $stmt->bindParam(':nom', $nombres);
        $stmt->bindParam(':ape', $apellidos);
        $stmt->bindParam(':tel', $telefono);
        $stmt->bindParam(':email', $email);
        $stmt->bindParam(':cargo', $idCargo);

        try {
            $resultado = $stmt->execute();
            $stmt->closeCursor();
            return $resultado;
        } catch (PDOException $e) {
            return false;
        }
    }

    public function eliminar($id) {
        $query = "CALL uspGestionarPersonal('ELIMINAR', :id, NULL, NULL, NULL, NULL, NULL)";
        $stmt = $this->conn->prepare($query);
        $stmt->bindParam(':id', $id);

        try {
            $resultado = $stmt->execute();
            $stmt->closeCursor();
            return $resultado;
        } catch (PDOException $e) {
            return false;
        }
    }
}
