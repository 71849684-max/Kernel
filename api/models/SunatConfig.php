<?php
namespace Models;

require_once __DIR__ . '/../config/Database.php';

use Config\Database;
use PDO;
use PDOException;

class SunatConfig {
    private $conn;

    public function __construct() {
        $db = new Database();
        $this->conn = $db->connect();
    }

    // --- Obtener la configuración actual ---
    public function obtenerConfiguracion() {
        if ($this->conn === null) return false;

        try {
            $stmt = $this->conn->prepare("CALL uspObtenerConfiguracionSunat()");
            $stmt->execute();
            $datos = $stmt->fetch(PDO::FETCH_ASSOC);
            $stmt->closeCursor();
            return $datos;
        } catch (PDOException $e) {
            error_log("Error en SunatConfig::obtenerConfiguracion - " . $e->getMessage());
            return false;
        }
    }

    // --- Actualizar la configuración ---
    public function actualizarConfiguracion($datos, $rutaCertificado = null) {
        if ($this->conn === null) return false;

        try {
            $query = "CALL uspActualizarConfiguracionSunat(
                        :ruc, :razon, :nombreCom, :dir, :ubigeo, :distrito, :provincia, :depto,
                        :usol, :csol, :certpass, :entorno, :rutaCert)";

            $stmt = $this->conn->prepare($query);

            $stmt->bindParam(':ruc', $datos['RUC'], PDO::PARAM_STR);
            $stmt->bindParam(':razon', $datos['RazonSocial'], PDO::PARAM_STR);
            $stmt->bindParam(':nombreCom', $datos['NombreComercial'], PDO::PARAM_STR);
            $stmt->bindParam(':dir', $datos['Direccion'], PDO::PARAM_STR);
            $stmt->bindParam(':ubigeo', $datos['Ubigeo'], PDO::PARAM_STR);
            $stmt->bindParam(':distrito', $datos['Distrito'], PDO::PARAM_STR);
            $stmt->bindParam(':provincia', $datos['Provincia'], PDO::PARAM_STR);
            $stmt->bindParam(':depto', $datos['Departamento'], PDO::PARAM_STR);
            $stmt->bindParam(':usol', $datos['UsuarioSOL'], PDO::PARAM_STR);
            $stmt->bindParam(':csol', $datos['ClaveSOL'], PDO::PARAM_STR);
            $stmt->bindParam(':certpass', $datos['CertificadoPassword'], PDO::PARAM_STR);
            $stmt->bindParam(':entorno', $datos['EntornoSUNAT'], PDO::PARAM_INT);
            $stmt->bindParam(':rutaCert', $rutaCertificado, PDO::PARAM_STR);

            $resultado = $stmt->execute();
            $stmt->closeCursor();
            return $resultado;
        } catch (PDOException $e) {
            error_log("Error en SunatConfig::actualizarConfiguracion - " . $e->getMessage());
            return false;
        }
    }
}
