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
            $query = "EXEC uspBuscarTicketCaja @CodigoTicket = :codigo";
            $stmt = $this->conn->prepare($query);
            $stmt->bindParam(':codigo', $codigo);
            $stmt->execute();

            return $stmt->fetch(PDO::FETCH_ASSOC);
        } catch (PDOException $e) {
            // Puedes registrar el error en un log si lo deseas
            return false;
        }
    }

    // --- Procesar la Entrega del Equipo ---
    // En models/Caja.php
    public function procesarEntrega($idRecepcion, $idUsuario, $metodoPago, $incluyeIGV = 1) {
        try {
            $query = "EXEC [dbo].[uspProcesarEntregaCaja] 
                  @IdRecepcion = :idRecepcion, 
                  @IdUsuario = :idUsuario, 
                  @MetodoPago = :metodoPago,
                  @IncluyeIGV = :incluyeIGV";

            $stmt = $this->conn->prepare($query);
            $stmt->bindParam(':idRecepcion', $idRecepcion, PDO::PARAM_INT);
            $stmt->bindParam(':idUsuario', $idUsuario, PDO::PARAM_INT);
            $stmt->bindParam(':metodoPago', $metodoPago, PDO::PARAM_STR);
            $stmt->bindParam(':incluyeIGV', $incluyeIGV, PDO::PARAM_INT); // Nuevo Binding

            $stmt->execute();
            return $stmt->fetch(PDO::FETCH_ASSOC);
        } catch (PDOException $e) {
            error_log("Error en Caja::procesarEntrega - " . $e->getMessage());
            return ["success" => 0, "message" => "Error de BD al procesar cobro."];
        }
    }
}
?>