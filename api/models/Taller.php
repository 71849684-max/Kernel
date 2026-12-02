<?php
namespace Models;

require_once __DIR__ . '/../config/Database.php';

use Config\Database;
use PDO;
use PDOException;

class Taller {
    private $conn;

    public function __construct() {
        $db = new Database();
        $this->conn = $db->connect();
    }

    public function listarTickets() {
        if ($this->conn === null) return [];

        try {
            $stmt = $this->conn->prepare("CALL uspListarTicketsTaller()");
            $stmt->execute();
            $datos = $stmt->fetchAll(PDO::FETCH_ASSOC);
            $stmt->closeCursor();
            return $datos;
        } catch (PDOException $e) {
            return [];
        }
    }

    public function actualizarTicket($id, $diagnostico, $costo, $estado, $idUsuario) {
        if ($this->conn === null) return false;

        try {
            $query = "CALL uspActualizarDiagnostico(:id, :diag, :costo, :estado, :user)";

            $stmt = $this->conn->prepare($query);
            $stmt->bindParam(':id', $id);
            $stmt->bindParam(':diag', $diagnostico);
            $stmt->bindParam(':costo', $costo);
            $stmt->bindParam(':estado', $estado);
            $stmt->bindParam(':user', $idUsuario);

            $resultado = $stmt->execute();
            $stmt->closeCursor();
            return $resultado;
        } catch (PDOException $e) {
            return false;
        }
    }

    public function listarEstados() {
        if ($this->conn === null) return [];

        try {
            $stmt = $this->conn->prepare(
                "CALL uspGestionarConfiguracion('LISTAR', 'ESTADO', NULL, NULL, NULL)"
            );
            $stmt->execute();
            $datos = $stmt->fetchAll(PDO::FETCH_ASSOC);
            $stmt->closeCursor();
            return $datos;
        } catch (PDOException $e) {
            return [];
        }
    }
}
