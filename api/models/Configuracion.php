<?php
namespace Models;
require_once __DIR__ . '/../config/Database.php';
use Config\Database;
use PDO;

class Configuracion {
    private $conn;

    public function __construct() {
        $database = new Database();
        $this->conn = $database->connect();
    }

    public function listar($entidad) {
        $query = "EXEC uspGestionarConfiguracion @Accion = 'LISTAR', @Entidad = :entidad";
        $stmt = $this->conn->prepare($query);
        $stmt->bindParam(':entidad', $entidad);
        $stmt->execute();
        return $stmt->fetchAll(PDO::FETCH_ASSOC);
    }

    // ACTUALIZADO: Acepta $color (opcional)
    public function guardar($entidad, $nombre, $color = null) {
        $query = "EXEC uspGestionarConfiguracion @Accion = 'GUARDAR', @Entidad = :entidad, @Nombre = :nombre, @Color = :color";
        $stmt = $this->conn->prepare($query);
        $stmt->bindParam(':entidad', $entidad);
        $stmt->bindParam(':nombre', $nombre);
        $stmt->bindParam(':color', $color); // Si es null, SQL usará el default o null
        return $stmt->execute();
    }

    // ACTUALIZADO: Acepta $color (opcional)
    public function editar($entidad, $id, $nombre, $color = null) {
        $query = "EXEC uspGestionarConfiguracion @Accion = 'EDITAR', @Entidad = :entidad, @Id = :id, @Nombre = :nombre, @Color = :color";
        $stmt = $this->conn->prepare($query);
        $stmt->bindParam(':entidad', $entidad);
        $stmt->bindParam(':id', $id);
        $stmt->bindParam(':nombre', $nombre);
        $stmt->bindParam(':color', $color);
        return $stmt->execute();
    }

    public function eliminar($entidad, $id) {
        $query = "EXEC uspGestionarConfiguracion @Accion = 'ELIMINAR', @Entidad = :entidad, @Id = :id";
        $stmt = $this->conn->prepare($query);
        $stmt->bindParam(':entidad', $entidad);
        $stmt->bindParam(':id', $id);
        return $stmt->execute();
    }
}
