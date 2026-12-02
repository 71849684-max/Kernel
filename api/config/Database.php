<?php
namespace Config;

use PDO;
use PDOException;

class Database {
    private string $host;
    private string $port;
    private string $db_name;
    private string $username;
    private string $password;

    public ?PDO $conn = null;

    public function __construct() {
        $this->cargarEntorno();

        $this->host = $this->env('DB_HOST', '127.0.0.1');
        $this->port = $this->env('DB_PORT', '3306');
        $this->db_name = $this->env('DB_DATABASE', 'kernel_db');
        $this->username = $this->env('DB_USERNAME', 'kernel');
        $this->password = $this->env('DB_PASSWORD', '');
    }

    /**
     * Carga api/.env con phpdotenv si está disponible.
     * Si vendor no existe, se usan las variables de entorno del sistema.
     */
    private function cargarEntorno(): void {
        static $cargado = false;
        if ($cargado) {
            return;
        }
        $cargado = true;

        $raiz = dirname(__DIR__);
        $autoload = $raiz . '/vendor/autoload.php';
        if (is_file($autoload)) {
            require_once $autoload;
        }

        if (class_exists('\Dotenv\Dotenv') && is_file($raiz . '/.env')) {
            \Dotenv\Dotenv::createImmutable($raiz)->safeLoad();
        }
    }

    private function env(string $clave, string $defecto = ''): string {
        $valor = $_ENV[$clave] ?? $_SERVER[$clave] ?? getenv($clave);
        if ($valor === false || $valor === null || $valor === '') {
            return $defecto;
        }
        return (string) $valor;
    }

    public function connect(): ?PDO {
        $this->conn = null;

        try {
            $dsn = "mysql:host={$this->host};port={$this->port};dbname={$this->db_name};charset=utf8mb4";

            $this->conn = new PDO($dsn, $this->username, $this->password, [
                PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
                PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
                PDO::ATTR_TIMEOUT => 5,
            ]);

        } catch (PDOException $e) {
            error_log('Error de conexión a la base de datos: ' . $e->getMessage());
            $this->responderError($e);
        } catch (\Throwable $e) {
            error_log('Error al inicializar MySQL: ' . $e->getMessage());
            $this->responderError($e);
        }

        return $this->conn;
    }

    private function responderError(\Throwable $e): void {
        if (!headers_sent()) {
            header('Content-Type: application/json; charset=UTF-8');
            http_response_code(500);
        }

        $debug = $this->env('APP_DEBUG', '0') === '1';
        $mensaje = $debug
            ? 'Error de Conexión: ' . $e->getMessage()
            : 'No se pudo conectar con la base de datos.';

        echo json_encode([
            'success' => false,
            'message' => $mensaje
        ]);
        exit;
    }
}
