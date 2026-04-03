<?php
// ================== HEADERS ==================
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Headers: Content-Type, Authorization, X-Requested-With");
header("Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS");
header("Content-Type: application/json; charset=UTF-8");

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit();
}

// ================== DEPENDENCIAS ==================
require_once __DIR__ . '/models/SunatConfig.php';
use Models\SunatConfig;

$modelo = new SunatConfig();
$method = $_SERVER['REQUEST_METHOD'];

// ================== VALIDACIONES ==================
function validarDatosConfig($d) {
    if (empty($d['RUC']) || strlen($d['RUC']) !== 11 || !ctype_digit($d['RUC'])) {
        return "El RUC debe tener exactamente 11 números.";
    }
    if (empty($d['RazonSocial'])) {
        return "La Razón Social es obligatoria.";
    }
    if (empty($d['Ubigeo']) || strlen($d['Ubigeo']) !== 6 || !ctype_digit($d['Ubigeo'])) {
        return "El Ubigeo de INEI debe tener 6 dígitos numéricos.";
    }
    return null;
}

// ================== CONTROLADOR ==================
try {

    // ---------- GET: OBTENER CONFIGURACIÓN ----------
    if ($method === 'GET') {
        $res = $modelo->obtenerConfiguracion();

        if ($res) {
            echo json_encode(["success" => true, "data" => $res]);
        } else {
            echo json_encode(["success" => false, "message" => "No se encontró configuración previa."]);
        }
        exit;
    }

    // ---------- POST: ACTUALIZAR CONFIGURACIÓN Y SUBIR CERTIFICADO ----------
    if ($method === 'POST') {

        // Al usar FormData desde React, los datos llegan por $_POST, no por JSON input
        $data = $_POST;

        $err = validarDatosConfig($data);
        if ($err) {
            echo json_encode(["success" => false, "message" => $err]);
            exit;
        }

        $rutaCertificado = null;

        // VERIFICAR Y MOVER EL CERTIFICADO DIGITAL
        if (isset($_FILES['certificado']) && $_FILES['certificado']['error'] === UPLOAD_ERR_OK) {

            $carpetaDestino = __DIR__ . '/sunat/certs/';
            // Crear carpeta si no existe
            if (!is_dir($carpetaDestino)) {
                mkdir($carpetaDestino, 0777, true);
            }
            $extension = pathinfo($_FILES['certificado']['name'], PATHINFO_EXTENSION);
            $nombreArchivo = 'cert_' . $data['RUC'] . '.' . $extension;
            $rutaCompleta = $carpetaDestino . $nombreArchivo;

            if (move_uploaded_file($_FILES['certificado']['tmp_name'], $rutaCompleta)) {
                // Guardamos la ruta relativa
                $rutaCertificado = 'sunat/certs/' . $nombreArchivo;
            } else {
                echo json_encode(["success" => false, "message" => "Error al guardar el archivo del certificado en el servidor."]);
                exit;
            }
        }

        // PROCEDER CON LA ACTUALIZACIÓN EN BASE DE DATOS
        $res = $modelo->actualizarConfiguracion($data, $rutaCertificado);

        echo json_encode([
            "success" => $res,
            "message" => $res ? "Configuración SUNAT actualizada correctamente" : "Error al actualizar la configuración"
        ]);
        exit;
    }

    // Métodos no permitidos
    echo json_encode(["success" => false, "message" => "Método no soportado"]);
    exit;

} catch (Throwable $e) {
    http_response_code(500);
    echo json_encode([
        "success" => false,
        "message" => "Error interno del servidor",
        "error" => $e->getMessage()
    ]);
}