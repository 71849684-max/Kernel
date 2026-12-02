<?php
namespace Models;

require_once __DIR__ . '/../config/Database.php';

use Config\Database;
use PDO;
use PDOException;

class Panel {
    private $conn;

    public function __construct() {
        $db = new Database();
        $this->conn = $db->connect();
    }

    public function obtenerDashboard() {
        if ($this->conn === null) return false;

        try {
            $stmt = $this->conn->prepare("CALL uspDashboardStats()");
            $stmt->execute();
            $stats = $stmt->fetch(PDO::FETCH_ASSOC) ?: [];
            $stmt->closeCursor();

            $stmt = $this->conn->prepare("CALL uspDashboardRecientes()");
            $stmt->execute();
            $recientes = $stmt->fetchAll(PDO::FETCH_ASSOC);
            $stmt->closeCursor();

            $stmt = $this->conn->prepare("CALL uspDashboardAlertas()");
            $stmt->execute();
            $alertas = $stmt->fetchAll(PDO::FETCH_ASSOC);
            $stmt->closeCursor();

            return [
                'stats' => $stats,
                'recientes' => $recientes,
                'alertas' => $alertas
            ];

        } catch (PDOException $e) {
            return false;
        }
    }
}
