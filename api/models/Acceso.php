<?php
namespace Models;

require_once __DIR__ . '/../config/Database.php';

use Config\Database;
use PDO;
use PDOException;

class Acceso {
    private $conn;

    public function __construct() {
        $database = new Database();
        $this->conn = $database->connect();
    }

    public function listar() {
        $stmt = $this->conn->prepare(
            "CALL uspGestionarUsuarios('LISTAR', NULL, NULL, NULL, NULL, NULL, NULL)"
        );
        $stmt->execute();
        $datos = $stmt->fetchAll(PDO::FETCH_ASSOC);
        $stmt->closeCursor();
        return $datos;
    }

    public function crear($usuario, $passwordHash, $idEmpleado, $palabraRecuperacion) {
        $query = "CALL uspGestionarUsuarios('CREAR', NULL, :user, :pass, :emp, :recup, 'Activo')";
        $stmt = $this->conn->prepare($query);
        $stmt->bindParam(':user', $usuario);
        $stmt->bindParam(':pass', $passwordHash);
        $stmt->bindParam(':emp', $idEmpleado);
        $stmt->bindParam(':recup', $palabraRecuperacion);

        try {
            $resultado = $stmt->execute();
            $stmt->closeCursor();
            return $resultado;
        } catch (PDOException $e) {
            return false;
        }
    }

    public function editar($idUsuario, $usuario, $passwordHash, $palabraRecuperacion, $estado) {
        $query = "CALL uspGestionarUsuarios('EDITAR', :id, :user, :pass, NULL, :recup, :estado)";
        $stmt = $this->conn->prepare($query);
        $stmt->bindParam(':id', $idUsuario);
        $stmt->bindParam(':user', $usuario);
        $stmt->bindParam(':pass', $passwordHash);
        $stmt->bindParam(':recup', $palabraRecuperacion);
        $stmt->bindParam(':estado', $estado);

        try {
            $resultado = $stmt->execute();
            $stmt->closeCursor();
            return $resultado;
        } catch (PDOException $e) {
            return false;
        }
    }

    public function eliminar($idUsuario) {
        $query = "CALL uspGestionarUsuarios('ELIMINAR', :id, NULL, NULL, NULL, NULL, NULL)";
        $stmt = $this->conn->prepare($query);
        $stmt->bindParam(':id', $idUsuario);

        try {
            $resultado = $stmt->execute();
            $stmt->closeCursor();
            return $resultado;
        } catch (PDOException $e) {
            return false;
        }
    }
}
