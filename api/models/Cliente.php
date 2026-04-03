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
        $stmt = $this->conn->prepare("EXEC uspGestionarClientes @Accion = 'LISTAR'");
        $stmt->execute();
        return $stmt->fetchAll(PDO::FETCH_ASSOC);
    }

    public function registrarNatural($doc, $nom, $ape, $tel, $email, $dir) {
        $query = "EXEC uspGestionarClientes @Accion = 'REGISTRAR_NATURAL', @Documento = :doc, @Nombre1 = :nom, @Nombre2 = :ape, @Telefono = :tel, @Email = :email, @Direccion = :dir";
        $stmt = $this->conn->prepare($query);
        $stmt->bindParam(':doc', $doc);
        $stmt->bindParam(':nom', $nom);
        $stmt->bindParam(':ape', $ape);
        $stmt->bindParam(':tel', $tel);
        $stmt->bindParam(':email', $email);
        $stmt->bindParam(':dir', $dir);
        return $stmt->execute();
    }

    public function registrarEmpresa($doc, $razon, $tel, $email, $dir) {
        $query = "EXEC uspGestionarClientes @Accion = 'REGISTRAR_EMPRESA', @Documento = :doc, @Nombre1 = :razon, @Telefono = :tel, @Email = :email, @Direccion = :dir";
        $stmt = $this->conn->prepare($query);
        $stmt->bindParam(':doc', $doc);
        $stmt->bindParam(':razon', $razon);
        $stmt->bindParam(':tel', $tel);
        $stmt->bindParam(':email', $email);
        $stmt->bindParam(':dir', $dir);
        return $stmt->execute();
    }

    public function actualizar($id, $doc, $nom1, $nom2, $tel, $email, $dir, $tipo) {
        $query = "EXEC uspGestionarClientes @Accion = 'EDITAR', @IdCliente = :id, @Documento = :doc, @Nombre1 = :nom1, @Nombre2 = :nom2, @Telefono = :tel, @Email = :email, @Direccion = :dir, @TipoCliente = :tipo";
        $stmt = $this->conn->prepare($query);
        $stmt->bindParam(':id', $id);
        $stmt->bindParam(':doc', $doc);
        $stmt->bindParam(':nom1', $nom1);
        $stmt->bindParam(':nom2', $nom2);
        $stmt->bindParam(':tel', $tel);
        $stmt->bindParam(':email', $email);
        $stmt->bindParam(':dir', $dir);
        $stmt->bindParam(':tipo', $tipo);
        return $stmt->execute();
    }

    public function eliminar($id) {
        $stmt = $this->conn->prepare("EXEC uspGestionarClientes @Accion = 'ELIMINAR', @IdCliente = :id");
        $stmt->bindParam(':id', $id);
        return $stmt->execute();
    }
}
