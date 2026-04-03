<?php
namespace Config;
use PDO;
use PDOException;
class Database {
    private $host = "DESKTOP-PQM98Q6\MSSQLSERVER01";
    private $db_name = "KernelDB";
    private $username = "sa";
    private $password = "123456";

    public $conn;

    public function connect() {
        $this->conn = null;

        try {
            $dsn = "sqlsrv:Server=" . $this->host . ";Database=" . $this->db_name;
            $this->conn = new PDO($dsn, $this->username, $this->password);

            $this->conn->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);
            $this->conn->setAttribute(PDO::SQLSRV_ATTR_ENCODING, PDO::SQLSRV_ENCODING_UTF8);

        } catch(PDOException $e) {
            header("Content-Type: application/json");
            echo json_encode([
                "success" => false,
                "message" => "Error de Conexión: " . $e->getMessage()
            ]);
            exit;
        }

        return $this->conn;
    }
}
