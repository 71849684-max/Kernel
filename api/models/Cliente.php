<?php
namespace Models;

require_once __DIR__ . '/../config/Database.php';

use Config\Database;
use PDO;
use PDOException;

class Cliente {
    private $conn;

    public function __construct() {
        $database = new Database();
        $this->conn = $database->connect();
    }

    public function listar() {
        $stmt = $this->conn->prepare(
            "CALL uspGestionarClientes('LISTAR', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL)"
        );
        $stmt->execute();
        $datos = $stmt->fetchAll(PDO::FETCH_ASSOC);
        $stmt->closeCursor();
        return $datos;
    }

    public function registrarNatural($doc, $nom, $ape, $tel, $email, $dir) {
        $query = "CALL uspGestionarClientes('REGISTRAR_NATURAL', NULL, :doc, :nom, :ape, :tel, :email, :dir, 'natural')";
        $stmt = $this->conn->prepare($query);
        $stmt->bindParam(':doc', $doc);
        $stmt->bindParam(':nom', $nom);
        $stmt->bindParam(':ape', $ape);
        $stmt->bindParam(':tel', $tel);
        $stmt->bindParam(':email', $email);
        $stmt->bindParam(':dir', $dir);

        try {
            $resultado = $stmt->execute();
            $stmt->closeCursor();
            return $resultado;
        } catch (PDOException $e) {
            return false;
        }
    }

    public function registrarEmpresa($doc, $razon, $tel, $email, $dir) {
        $query = "CALL uspGestionarClientes('REGISTRAR_EMPRESA', NULL, :doc, :razon, NULL, :tel, :email, :dir, 'empresa')";
        $stmt = $this->conn->prepare($query);
        $stmt->bindParam(':doc', $doc);
        $stmt->bindParam(':razon', $razon);
        $stmt->bindParam(':tel', $tel);
        $stmt->bindParam(':email', $email);
        $stmt->bindParam(':dir', $dir);

        try {
            $resultado = $stmt->execute();
            $stmt->closeCursor();
            return $resultado;
        } catch (PDOException $e) {
            return false;
        }
    }

    public function actualizar($id, $doc, $nom1, $nom2, $tel, $email, $dir, $tipo) {
        $query = "CALL uspGestionarClientes('EDITAR', :id, :doc, :nom1, :nom2, :tel, :email, :dir, :tipo)";
        $stmt = $this->conn->prepare($query);
        $stmt->bindParam(':id', $id);
        $stmt->bindParam(':doc', $doc);
        $stmt->bindParam(':nom1', $nom1);
        $stmt->bindParam(':nom2', $nom2);
        $stmt->bindParam(':tel', $tel);
        $stmt->bindParam(':email', $email);
        $stmt->bindParam(':dir', $dir);
        $stmt->bindParam(':tipo', $tipo);

        try {
            $resultado = $stmt->execute();
            $stmt->closeCursor();
            return $resultado;
        } catch (PDOException $e) {
            return false;
        }
    }

    public function eliminar($id) {
        $stmt = $this->conn->prepare(
            "CALL uspGestionarClientes('ELIMINAR', :id, NULL, NULL, NULL, NULL, NULL, NULL, NULL)"
        );
        $stmt->bindParam(':id', $id);

        try {
            $resultado = $stmt->execute();
            $stmt->closeCursor();
            return $resultado;
        } catch (PDOException $e) {
            return false;
        }
    }
}
