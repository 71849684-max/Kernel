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
            $query = "EXEC [dbo].[uspObtenerConfiguracionSunat]";
            $stmt = $this->conn->prepare($query);
            $stmt->execute();

            return $stmt->fetch(PDO::FETCH_ASSOC);
        } catch (PDOException $e) {
            error_log("Error en SunatConfig::obtenerConfiguracion - " . $e->getMessage());
            return false;
        }
    }

    // --- Actualizar la configuración ---
    public function actualizarConfiguracion($datos, $rutaCertificado = null) {
        if ($this->conn === null) return false;

        try {
            // Llamamos al procedimiento almacenado
            $query = "EXEC [dbo].[uspActualizarConfiguracionSunat] 
                      @RUC = :ruc, 
                      @RazonSocial = :razon, 
                      @NombreComercial = :nombreCom, 
                      @Direccion = :dir, 
                      @Ubigeo = :ubigeo, 
                      @Distrito = :distrito, 
                      @Provincia = :provincia, 
                      @Departamento = :depto, 
                      @UsuarioSOL = :usol, 
                      @ClaveSOL = :csol, 
                      @CertificadoPassword = :certpass, 
                      @EntornoSUNAT = :entorno,
                      @CertificadoRuta = :rutaCert";

            $stmt = $this->conn->prepare($query);

            // Bind de variables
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

            // Pasamos la ruta, o NULL si no se subió un certificado nuevo
            $stmt->bindParam(':rutaCert', $rutaCertificado, PDO::PARAM_STR);

            return $stmt->execute();
        } catch (PDOException $e) {
            error_log("Error en SunatConfig::actualizarConfiguracion - " . $e->getMessage());
            return false;
        }
    }
}