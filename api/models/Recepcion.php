<?php
namespace Models;

require_once __DIR__ . '/../config/Database.php';

use Config\Database;
use PDO;
use Exception;

class Recepcion {
    private $conn;

    public function __construct() {
        $database = new Database();
        $this->conn = $database->connect();
    }

    public function listarTipos() {
        $stmt = $this->conn->prepare(
            "CALL uspGestionarConfiguracion('LISTAR', 'TIPO', NULL, NULL, NULL)"
        );
        $stmt->execute();
        $datos = $stmt->fetchAll(PDO::FETCH_ASSOC);
        $stmt->closeCursor();
        return $datos;
    }

    public function listarMarcas() {
        $stmt = $this->conn->prepare(
            "CALL uspGestionarConfiguracion('LISTAR', 'MARCA', NULL, NULL, NULL)"
        );
        $stmt->execute();
        $datos = $stmt->fetchAll(PDO::FETCH_ASSOC);
        $stmt->closeCursor();
        return $datos;
    }

    public function listarAccesoriosCatalog() {
        $stmt = $this->conn->prepare(
            "CALL uspGestionarConfiguracion('LISTAR', 'ACCESORIO', NULL, NULL, NULL)"
        );
        $stmt->execute();
        $datos = $stmt->fetchAll(PDO::FETCH_ASSOC);
        $stmt->closeCursor();
        return $datos;
    }

    public function registrarCompleto($datos) {
        try {
            if (empty($datos['idUsuario'])) {
                return ["success" => false, "message" => "No se pudo identificar al usuario de la sesión."];
            }

            $query = "CALL uspGestionarRecepciones(
                        'REGISTRAR',
                        :cli, :per, :user, :tipo, :marca,
                        :mod, :ser, :pass, :prob, :obs, :fisico,
                        :fecha, :costo, :adelanto, :prio)";

            $stmt = $this->conn->prepare($query);
            $stmt->bindValue(':cli', $datos['idCliente'], PDO::PARAM_INT);
            $stmt->bindValue(':per', $datos['idPersonal'], PDO::PARAM_INT);
            $stmt->bindValue(':user', $datos['idUsuario'], PDO::PARAM_INT);
            $stmt->bindValue(':tipo', $datos['idTipoEquipo'], PDO::PARAM_INT);
            $stmt->bindValue(':marca', $datos['idMarca'], PDO::PARAM_INT);
            $stmt->bindValue(':prob', $datos['problema'], PDO::PARAM_STR);
            $stmt->bindValue(':mod', $datos['modelo'] ?? '', PDO::PARAM_STR);
            $stmt->bindValue(':ser', $datos['serie'] ?? '', PDO::PARAM_STR);
            $stmt->bindValue(':pass', $datos['contrasena'] ?? '', PDO::PARAM_STR);
            $stmt->bindValue(':obs', $datos['observaciones'] ?? '', PDO::PARAM_STR);
            $stmt->bindValue(':fisico', $datos['observaciones'] ?? 'Sin detalles estéticos', PDO::PARAM_STR);

            $fecha = $datos['fechaEstimada'] ?? '';
            if (empty($fecha)) {
                $stmt->bindValue(':fecha', null, PDO::PARAM_NULL);
            } else {
                $stmt->bindValue(':fecha', str_replace('T', ' ', $fecha), PDO::PARAM_STR);
            }

            $stmt->bindValue(':costo', !empty($datos['costoEstimado']) ? $datos['costoEstimado'] : 0, PDO::PARAM_STR);
            $stmt->bindValue(':adelanto', !empty($datos['adelanto']) ? $datos['adelanto'] : 0, PDO::PARAM_STR);
            $stmt->bindValue(':prio', !empty($datos['prioridad']) ? $datos['prioridad'] : 'Normal', PDO::PARAM_STR);

            $stmt->execute();
            $resultado = $stmt->fetch(PDO::FETCH_ASSOC);
            $stmt->closeCursor();

            if ($resultado && isset($resultado['success']) && $resultado['success'] == 1) {
                $idEquipo = $resultado['idEquipoGenerado'];

                if (!empty($datos['accesoriosSeleccionados']) && is_array($datos['accesoriosSeleccionados'])) {
                    foreach ($datos['accesoriosSeleccionados'] as $acc) {
                        $this->agregarAccesorio($idEquipo, $acc['id'], $acc['observacion']);
                    }
                }

                return [
                    "success" => true,
                    "message" => $resultado['message'],
                    "ticket" => $resultado['ticket'] ?? null
                ];
            }

            return ["success" => false, "message" => $resultado['message'] ?? 'Error desconocido'];

        } catch (Exception $e) {
            return ["success" => false, "message" => "PHP Error: " . $e->getMessage()];
        }
    }

    private function agregarAccesorio($idEquipo, $idAccesorio, $obs) {
        $sql = "CALL uspAgregarAccesorioAEquipo(:ideq, :idacc, :obs)";
        $stmt = $this->conn->prepare($sql);
        $stmt->bindParam(':ideq', $idEquipo);
        $stmt->bindParam(':idacc', $idAccesorio);
        $stmt->bindParam(':obs', $obs);
        $stmt->execute();
        $stmt->closeCursor();
    }

    public function obtenerPorTicket($ticket) {
        try {
            $sql = "CALL uspObtenerDatosTicket(:ticket)";
            $stmt = $this->conn->prepare($sql);
            $stmt->bindParam(':ticket', $ticket);
            $stmt->execute();
            $datos = $stmt->fetch(PDO::FETCH_ASSOC);
            $stmt->closeCursor();
            return $datos;
        } catch (Exception $e) {
            return null;
        }
    }
}
