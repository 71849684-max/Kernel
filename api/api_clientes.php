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
require_once __DIR__ . '/models/Cliente.php';
use Models\Cliente;

// ================== CONFIG ==================
$modelo = new Cliente();

// Token de Decolecta: se configura en api/.env como DECOLECTA_API_TOKEN
$API_TOKEN = $_ENV['DECOLECTA_API_TOKEN'] ?? $_SERVER['DECOLECTA_API_TOKEN'] ?? (getenv('DECOLECTA_API_TOKEN') ?: '');
$method = $_SERVER['REQUEST_METHOD'];
$data = json_decode(file_get_contents("php://input"), true);

// ================== FUNCIÓN DECOLECTA ==================
function buscarDatosExternos($numero, $token) {
    if ($token === '' || !ctype_digit($numero)) return null;

    if (strlen($numero) === 8) {
        $url = "https://api.decolecta.com/v1/reniec/dni?numero=$numero";
    } elseif (strlen($numero) === 11) {
        $url = "https://api.decolecta.com/v1/sunat/ruc?numero=$numero";
    } else {
        return null;
    }

    $ch = curl_init($url);
    curl_setopt_array($ch, [
        CURLOPT_RETURNTRANSFER => true,
        CURLOPT_TIMEOUT => 15,
        CURLOPT_HTTPHEADER => [
            "Authorization: Bearer $token",
            "Accept: application/json"
        ],
        // 🔥 NECESARIO EN LOCALHOST (XAMPP / WAMP / LARAGON)
        CURLOPT_SSL_VERIFYPEER => false,
        CURLOPT_SSL_VERIFYHOST => false
    ]);

    $response = curl_exec($ch);
    $httpCode = curl_getinfo($ch, CURLINFO_HTTP_CODE);
    curl_close($ch);

    if ($httpCode === 200 && $response) {
        return json_decode($response, true);
    }

    return null;
}

// ================== VALIDACIONES ==================
function validarDatos($d, $tipo) {
    if (!isset($d['documento']) || !ctype_digit($d['documento'])) {
        return "El documento solo debe contener números.";
    }

    if ($tipo === 'natural') {
        if (strlen($d['documento']) !== 8) return "El DNI debe tener 8 dígitos.";
        if (!preg_match("/^[a-zA-ZáéíóúÁÉÍÓÚñÑ\s]+$/", $d['nombres'])) {
            return "Nombre inválido.";
        }
    } else {
        if (strlen($d['documento']) !== 11) return "El RUC debe tener 11 dígitos.";
        if (empty($d['razonSocial'])) return "La Razón Social es obligatoria.";
    }

    return null;
}

// ================== CONTROLADOR ==================
try {

    // ---------- GET ----------
    if ($method === 'GET') {

        // 🔎 BUSCAR DNI / RUC (DECOLECTA)
        if (isset($_GET['op']) && $_GET['op'] === 'buscar_documento') {

            $doc = $_GET['documento'] ?? '';
            if ($API_TOKEN === '') {
                echo json_encode(["success" => false, "message" => "Configure DECOLECTA_API_TOKEN en el servidor."]);
                exit;
            }
            $datos = buscarDatosExternos($doc, $API_TOKEN);

            if ($datos) {

                if (strlen($doc) === 8) {
                    // ✅ DNI
                    $respuesta = [
                        'tipo' => 'natural',
                        'nombres'   => $datos['first_name'] ?? '',
                        'apellidos' => trim(
                            ($datos['first_last_name'] ?? '') . ' ' .
                            ($datos['second_last_name'] ?? '')
                        ),
                        'direccion' => ''
                    ];
                } else {
                    // ✅ RUC
                    $respuesta = [
                        'tipo'         => 'empresa',
                        'razon_social' => $datos['razon_social'] ?? '',
                        'direccion'    => $datos['direccion'] ?? '',
                        'estado'       => $datos['estado'] ?? '',
                        'condicion'    => $datos['condicion'] ?? ''
                    ];
                }

                echo json_encode(["success" => true, "data" => $respuesta]);
            } else {
                echo json_encode(["success" => false, "message" => "No encontrado"]);
            }
            exit;
        }

        // 📄 LISTAR CLIENTES
        $res = $modelo->listar();
        echo json_encode(["success" => true, "data" => $res]);
        exit;
    }

    // ---------- POST ----------
    if ($method === 'POST') {

        $tipo = $data['tipo'] ?? '';
        $err = validarDatos($data, $tipo);
        if ($err) {
            echo json_encode(["success" => false, "message" => $err]);
            exit;
        }

        $res = ($tipo === 'natural')
            ? $modelo->registrarNatural(
                $data['documento'],
                $data['nombres'],
                $data['apellidos'],
                $data['telefono'] ?? '',
                $data['email'] ?? '',
                $data['direccion'] ?? ''
            )
            : $modelo->registrarEmpresa(
                $data['documento'],
                $data['razonSocial'],
                $data['telefono'] ?? '',
                $data['email'] ?? '',
                $data['direccion'] ?? ''
            );

        echo json_encode([
            "success" => $res,
            "message" => $res ? "Registrado correctamente" : "Error al registrar"
        ]);
        exit;
    }

    // ---------- PUT ----------
    if ($method === 'PUT') {

        $tipo = $data['tipo'] ?? '';
        $err = validarDatos($data, $tipo);
        if ($err) {
            echo json_encode(["success" => false, "message" => $err]);
            exit;
        }

        $nom1 = ($tipo === 'empresa') ? $data['razonSocial'] : $data['nombres'];
        $nom2 = ($tipo === 'empresa') ? null : $data['apellidos'];

        $res = $modelo->actualizar(
            $data['idCliente'],
            $data['documento'],
            $nom1,
            $nom2,
            $data['telefono'] ?? '',
            $data['email'] ?? '',
            $data['direccion'] ?? '',
            $tipo
        );

        echo json_encode([
            "success" => $res,
            "message" => $res ? "Actualizado correctamente" : "Error al actualizar"
        ]);
        exit;
    }

    // ---------- DELETE ----------
    if ($method === 'DELETE') {

        $id = $_GET['id'] ?? null;
        if ($id && $modelo->eliminar($id)) {
            echo json_encode(["success" => true, "message" => "Eliminado correctamente"]);
        } else {
            echo json_encode(["success" => false, "message" => "Error al eliminar"]);
        }
        exit;
    }

} catch (Throwable $e) {
    http_response_code(500);
    echo json_encode([
        "success" => false,
        "message" => "Error servidor",
        "error" => $e->getMessage()
    ]);
}
