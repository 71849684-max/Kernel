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
        $stmt = $this->conn->prepare("EXEC uspGestionarConfiguracion @Accion = 'LISTAR', @Entidad = 'TIPO'");
        $stmt->execute();
        return $stmt->fetchAll(PDO::FETCH_ASSOC);
    }

    public function listarMarcas() {
        $stmt = $this->conn->prepare("EXEC uspGestionarConfiguracion @Accion = 'LISTAR', @Entidad = 'MARCA'");
        $stmt->execute();
        return $stmt->fetchAll(PDO::FETCH_ASSOC);
    }

    public function listarAccesoriosCatalog() {
        $stmt = $this->conn->prepare("EXEC uspGestionarConfiguracion @Accion = 'LISTAR', @Entidad = 'ACCESORIO'");
        $stmt->execute();
        return $stmt->fetchAll(PDO::FETCH_ASSOC);
    }

    public function registrarCompleto($datos) {
        try {
            $query = "EXEC uspGestionarRecepciones 
                        @Accion = 'REGISTRAR', 
                        @IdCliente = :cli, 
                        @IdPersonal = :per, 
                        @IdUsuarioSesion = :user,
                        @IdTipoEquipo = :tipo, 
                        @IdMarca = :marca, 
                        @Modelo = :mod, 
                        @Serie = :ser, 
                        @ContrasenaEquipo = :pass,
                        @ProblemaReportado = :prob, 
                        @Observaciones = :obs,
                        @EstadoFisico = :fisico, 
                        @FechaEstimada = :fecha,
                        @CostoEstimado = :costo,
                        @Adelanto = :adelanto,
                        @Prioridad = :prio";

            $stmt = $this->conn->prepare($query);
            $stmt->bindValue(':cli', $datos['idCliente'], PDO::PARAM_INT);
            $stmt->bindValue(':per', $datos['idPersonal'], PDO::PARAM_INT);
            $stmt->bindValue(':tipo', $datos['idTipoEquipo'], PDO::PARAM_INT);
            $stmt->bindValue(':marca', $datos['idMarca'], PDO::PARAM_INT);
            $stmt->bindValue(':prob', $datos['problema'], PDO::PARAM_STR);
            if (empty($datos['idUsuario'])) {
                $stmt->bindValue(':user', 1, PDO::PARAM_INT);
            } else {
                $stmt->bindValue(':user', $datos['idUsuario'], PDO::PARAM_INT);
            }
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
                    "message" => $resultado['message']
                ];
            }

            return ["success" => false, "message" => $resultado['message'] ?? 'Error desconocido'];

        } catch (Exception $e) {
            return ["success" => false, "message" => "PHP Error: " . $e->getMessage()];
        }
    }

    private function agregarAccesorio($idEquipo, $idAccesorio, $obs) {
        $sql = "EXEC uspAgregarAccesorioAEquipo @IdEquipo = :ideq, @IdAccesorio = :idacc, @Observacion = :obs";
        $stmt = $this->conn->prepare($sql);
        $stmt->bindParam(':ideq', $idEquipo);
        $stmt->bindParam(':idacc', $idAccesorio);
        $stmt->bindParam(':obs', $obs);
        $stmt->execute();
    }

    public function obtenerPorTicket($ticket) {
        try {
            $sql = "EXEC uspObtenerDatosTicket @CodigoTicket = :ticket";

            $stmt = $this->conn->prepare($sql);
            $stmt->bindParam(':ticket', $ticket);
            $stmt->execute();

            return $stmt->fetch(PDO::FETCH_ASSOC);
        } catch (Exception $e) {
            return null;
        }
    }
}
