<?php
namespace Models;

require_once __DIR__ . '/../config/Database.php';

use Config\Database;
use PDO;
use PDOException;

class Configuracion {
    private $conn;

    public function __construct() {
        $database = new Database();
        $this->conn = $database->connect();
    }

    public function listar($entidad) {
        $query = "CALL uspGestionarConfiguracion('LISTAR', :entidad, NULL, NULL, NULL)";
        $stmt = $this->conn->prepare($query);
        $stmt->bindParam(':entidad', $entidad);
        $stmt->execute();
        $datos = $stmt->fetchAll(PDO::FETCH_ASSOC);
        $stmt->closeCursor();
        return $datos;
    }

    public function guardar($entidad, $nombre, $color = null) {
        $query = "CALL uspGestionarConfiguracion('GUARDAR', :entidad, NULL, :nombre, :color)";
        $stmt = $this->conn->prepare($query);
        $stmt->bindParam(':entidad', $entidad);
        $stmt->bindParam(':nombre', $nombre);
        $stmt->bindParam(':color', $color);

        try {
            $resultado = $stmt->execute();
            $stmt->closeCursor();
            return $resultado;
        } catch (PDOException $e) {
            return false;
        }
    }

    public function editar($entidad, $id, $nombre, $color = null) {
        $query = "CALL uspGestionarConfiguracion('EDITAR', :entidad, :id, :nombre, :color)";
        $stmt = $this->conn->prepare($query);
        $stmt->bindParam(':entidad', $entidad);
        $stmt->bindParam(':id', $id);
        $stmt->bindParam(':nombre', $nombre);
        $stmt->bindParam(':color', $color);

        try {
            $resultado = $stmt->execute();
            $stmt->closeCursor();
            return $resultado;
        } catch (PDOException $e) {
            return false;
        }
    }

    public function eliminar($entidad, $id) {
        $query = "CALL uspGestionarConfiguracion('ELIMINAR', :entidad, :id, NULL, NULL)";
        $stmt = $this->conn->prepare($query);
        $stmt->bindParam(':entidad', $entidad);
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
