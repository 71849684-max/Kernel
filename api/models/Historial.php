<?php
namespace Models;

require_once __DIR__ . '/../config/Database.php';

use Config\Database;
use PDO;
use PDOException;

class Historial {
    private $conn;

    public function __construct() {
        $db = new Database();
        $this->conn = $db->connect();
    }

    public function buscarPorDocumento($documento) {
        if ($this->conn === null) return false;

        try {
            $stmt = $this->conn->prepare("CALL uspBuscarHistorialCliente(:documento)");
            $stmt->bindParam(':documento', $documento);
            $stmt->execute();

            $resultados = $stmt->fetchAll(PDO::FETCH_ASSOC);
            $stmt->closeCursor();

            if (count($resultados) === 0) {
                return false;
            }

            $cliente = [
                'nombres' => !empty($resultados[0]['RazonSocial'])
                    ? $resultados[0]['RazonSocial']
                    : trim($resultados[0]['Nombres'] . ' ' . $resultados[0]['Apellidos']),
                'documento' => $resultados[0]['Documento'],
                'telefono' => $resultados[0]['Telefono'],
                'direccion' => $resultados[0]['Direccion']
            ];

            $equiposMap = [];

            foreach ($resultados as $row) {
                if (empty($row['ID_EQUIPO'])) continue;

                $idEquipo = $row['ID_EQUIPO'];

                if (!isset($equiposMap[$idEquipo])) {
                    $equiposMap[$idEquipo] = [
                        'id' => $idEquipo,
                        'tipo' => $row['TipoEquipo'],
                        'marca' => $row['Marca'],
                        'modelo' => $row['Modelo'],
                        'serie' => $row['Serie'],
                        'historial' => []
                    ];
                }

                if (!empty($row['CodigoTicket'])) {
                    $equiposMap[$idEquipo]['historial'][] = [
                        'ticket' => $row['CodigoTicket'],
                        'fecha' => $row['Fecha'],
                        'estado' => $row['EstadoTicket'],
                        'falla' => $row['Falla'],
                        'diagnostico' => $row['Diagnostico'],
                        'costo' => number_format((float)$row['Costo'], 2)
                    ];
                }
            }

            return [
                'cliente' => $cliente,
                'equipos' => array_values($equiposMap)
            ];

        } catch (PDOException $e) {
            return false;
        }
    }
}
