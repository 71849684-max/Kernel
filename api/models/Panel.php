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
            $query = "EXEC uspObtenerDatosDashboard";
            $stmt = $this->conn->prepare($query);
            $stmt->execute();

            // 1. Obtenemos la primera consulta (Estadísticas)
            $stats = $stmt->fetch(PDO::FETCH_ASSOC);

            // 2. Pasamos a la segunda consulta (Últimas Recepciones)
            $stmt->nextRowset();
            $ultimasRecepciones = $stmt->fetchAll(PDO::FETCH_ASSOC);

            // 3. Pasamos a la tercera consulta (Alertas)
            $stmt->nextRowset();
            $alertas = $stmt->fetchAll(PDO::FETCH_ASSOC);
            return [
                'stats' => $stats,
                'recientes' => $ultimasRecepciones,
                'alertas' => $alertas
            ];

        } catch (PDOException $e) {
            return false;
        }
    }
}
