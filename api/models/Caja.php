<?php
namespace Models;

require_once __DIR__ . '/../config/Database.php';

use Config\Database;
use PDO;
use PDOException;

class Caja {
    private $conn;

    public function __construct() {
        $db = new Database();
        $this->conn = $db->connect();
    }

    // --- Buscar Ticket por Código ---
    public function buscarTicket($codigo) {
        if ($this->conn === null) return false;

        try {
            $stmt = $this->conn->prepare("CALL uspBuscarTicketCaja(:codigo)");
            $stmt->bindParam(':codigo', $codigo);
            $stmt->execute();

            $datos = $stmt->fetch(PDO::FETCH_ASSOC);
            $stmt->closeCursor();
            return $datos;
        } catch (PDOException $e) {
            return false;
        }
    }

    // --- Procesar la Entrega del Equipo ---
    public function procesarEntrega($idRecepcion, $idUsuario, $metodoPago, $incluyeIGV = 1, $tipoComprobante = '00') {
        try {
            $query = "CALL uspProcesarEntregaCaja(
                        :idRecepcion, :idUsuario, :metodoPago, :incluyeIGV, :tipoComprobante)";

            $stmt = $this->conn->prepare($query);
            $stmt->bindParam(':idRecepcion', $idRecepcion, PDO::PARAM_INT);
            $stmt->bindParam(':idUsuario', $idUsuario, PDO::PARAM_INT);
            $stmt->bindParam(':metodoPago', $metodoPago, PDO::PARAM_STR);
            $stmt->bindParam(':incluyeIGV', $incluyeIGV, PDO::PARAM_INT);
            $stmt->bindParam(':tipoComprobante', $tipoComprobante, PDO::PARAM_STR);

            $stmt->execute();
            $datos = $stmt->fetch(PDO::FETCH_ASSOC);
            $stmt->closeCursor();
            return $datos;
        } catch (PDOException $e) {
            error_log("Error en Caja::procesarEntrega - " . $e->getMessage());
            return ["success" => 0, "message" => "Error de BD al procesar cobro."];
        }
    }
}
