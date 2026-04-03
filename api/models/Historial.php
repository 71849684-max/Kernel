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
            $query = "EXEC uspBuscarHistorialCliente @Documento = :documento";
            $stmt = $this->conn->prepare($query);
            $stmt->bindParam(':documento', $documento);
            $stmt->execute();

            $resultados = $stmt->fetchAll(PDO::FETCH_ASSOC);

            // Si el array está vacío, el cliente no existe
            if (count($resultados) === 0) {
                return false;
            }

            // --- AGRUPAR LOS DATOS PARA REACT ---

            // 1. Datos del cliente (tomamos la primera fila porque se repite)
            $cliente = [
                'nombres' => !empty($resultados[0]['RazonSocial'])
                    ? $resultados[0]['RazonSocial']
                    : trim($resultados[0]['Nombres'] . ' ' . $resultados[0]['Apellidos']),
                'documento' => $resultados[0]['Documento'],
                'telefono' => $resultados[0]['Telefono'],
                'direccion' => $resultados[0]['Direccion']
            ];

            // 2. Agrupar Equipos y sus Tickets
            $equiposMap = [];

            foreach ($resultados as $row) {
                // Si el cliente fue registrado pero aún no tiene equipos/tickets
                if (empty($row['ID_EQUIPO'])) continue;

                $idEquipo = $row['ID_EQUIPO'];

                // Si el equipo aún no está en el mapa, lo creamos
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

                // Agregamos el ticket a ese equipo específico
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

            // Retornamos el formato exacto que la interfaz React necesita
            return [
                'cliente' => $cliente,
                'equipos' => array_values($equiposMap) // Convierte a array indexado [0, 1, 2...]
            ];

        } catch (PDOException $e) {
            return false;
        }
    }
}
?>