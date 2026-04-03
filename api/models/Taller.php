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
        // AQUI ESTA EL CAMBIO: Usamos connect() que es como se llama en tu archivo
        $this->conn = $db->connect();
    }

    public function listarTickets() {
        if ($this->conn === null) return [];

        try {
            $query = "EXEC uspListarTicketsTaller";
            $stmt = $this->conn->prepare($query);
            $stmt->execute();
            return $stmt->fetchAll(PDO::FETCH_ASSOC);
        } catch (PDOException $e) {
            return [];
        }
    }

    public function actualizarTicket($id, $diagnostico, $costo, $estado, $idUsuario) {
        if ($this->conn === null) return false;

        try {
            $query = "EXEC uspActualizarDiagnostico 
                        @IdRecepcion = :id, 
                        @Diagnostico = :diag, 
                        @Costo = :costo, 
                        @NuevoEstado = :estado, 
                        @IdUsuario = :user";

            $stmt = $this->conn->prepare($query);

            $stmt->bindParam(':id', $id);
            $stmt->bindParam(':diag', $diagnostico);
            $stmt->bindParam(':costo', $costo);
            $stmt->bindParam(':estado', $estado);
            $stmt->bindParam(':user', $idUsuario);

            return $stmt->execute();
        } catch (PDOException $e) {
            return false;
        }
    }
    public function listarEstados() {
        if ($this->conn === null) return [];
        try {
            // Llamamos al SP de configuración que ya tienes
            $query = "EXEC uspGestionarConfiguracion @Accion='LISTAR', @Entidad='ESTADO'";
            $stmt = $this->conn->prepare($query);
            $stmt->execute();
            return $stmt->fetchAll(PDO::FETCH_ASSOC);
        } catch (PDOException $e) {
            return [];
        }
    }
}