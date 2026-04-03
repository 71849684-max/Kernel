<?php
// Mostramos los errores en pantalla para depurar fácilmente
ini_set('display_errors', 1);
error_reporting(E_ALL);

// 1. IMPORTAMOS TODAS LAS CLASES AQUÍ ARRIBA
require_once 'sunat/GeneradorXML.php';
require_once 'sunat/Firmador.php';
require_once 'sunat/EnviadorSunat.php'; // Movido a la parte superior

// Los "use" SIEMPRE van al principio del archivo
use Utils\GeneradorXML;
use Utils\Firmador;
use Utils\EnviadorSunat; // Movido a la parte superior

// 2. DATOS DE PRUEBA
$emisor = [
    'NombreComercial' => 'MI TALLER AUTOMOTRIZ',
    'RazonSocial'     => 'MI TALLER S.A.C.',
    'RUC'             => '20100066603', // RUC de prueba
    'Ubigeo'          => '150101',
    'Direccion'       => 'Av. Los Motores 123, Huancayo'
];

$cliente = [
    'razon_social' => 'CLIENTE DE PRUEBA S.A.',
    'ruc'          => '20123456789'
];

$comprobante = [
    'serie'          => 'F001',
    'correlativo'    => '00000001',
    'fecha_emision'  => date('Y-m-d'), // Fecha de hoy
    'hora_emision'   => date('H:i:s'), // Hora actual
    'moneda'         => 'PEN',
    'total_igv'      => 18.00,
    'total_gravadas' => 100.00,
    'total_pagar'    => 118.00
];

$detalles = [
    [
        'cantidad'                => 1,
        'unidad_medida'           => 'ZZ', // ZZ = Servicio (Catálogo 03 SUNAT)
        'descripcion'             => 'MANTENIMIENTO PREVENTIVO DE MOTOR',
        'subtotal'                => 100.00,
        'precio_unitario_con_igv' => 118.00,
        'precio_unitario_sin_igv' => 100.00
    ]
];

try {
    // 3. GENERAMOS EL TEXTO DEL XML (SIN FIRMAR)
    $generador = new GeneradorXML();
    $xmlSinFirmar = $generador->crearFactura($emisor, $cliente, $comprobante, $detalles);

    // 4. FIRMAMOS EL XML
    $firmador = new Firmador();

    // CORRECCIÓN: Nombre exacto del certificado según tu captura de pantalla
    $rutaCertificado = __DIR__ . '/sunat/certs/cert_20123456789.pfx';
    $claveCertificado = '71849684'; // Clave de LLAMA.pe

    $xmlFirmado = $firmador->firmarXml($xmlSinFirmar, $rutaCertificado, $claveCertificado);

    // 5. REGLA DE SUNAT: Nomenclatura obligatoria del archivo XML
    $nombreArchivo = $emisor['RUC'] . '-01-' . $comprobante['serie'] . '-' . $comprobante['correlativo'] . '.xml';

    // 6. CREAMOS LA CARPETA Y GUARDAMOS EL ARCHIVO FIRMADO FÍSICAMENTE
    $rutaCarpeta = __DIR__ . '/sunat/xml/';
    if (!is_dir($rutaCarpeta)) {
        mkdir($rutaCarpeta, 0777, true);
    }
    $rutaCompleta = $rutaCarpeta . $nombreArchivo;
    file_put_contents($rutaCompleta, $xmlFirmado);

    // 7. ENVIAMOS A SUNAT
    $enviador = new EnviadorSunat();

    // Credenciales de prueba genéricas de SUNAT (Solo para BETA)
    $usuarioSol = 'MODDATOS';
    $claveSol   = 'moddatos';

    // Ejecutamos el envío
    $respuestaSunat = $enviador->enviarFactura($rutaCompleta, $emisor['RUC'], $usuarioSol, $claveSol, 'beta');

    // 8. MOSTRAMOS EL RESULTADO EN PANTALLA
    echo "<div style='font-family: sans-serif; padding: 20px;'>";
    echo "<h2 style='color: green;'>✅ ¡Factura Enviada y Aceptada por SUNAT!</h2>";
    echo "<p><b>Respuesta SUNAT:</b> " . $respuestaSunat['mensaje'] . "</p>";
    echo "<p><b>Tu archivo CDR (Constancia) se guardó en:</b> " . $respuestaSunat['ruta_cdr'] . "</p>";
    echo "<h3>Contenido del XML FIRMADO:</h3>";
    echo "<textarea style='width: 100%; height: 300px; background: #111; color: #0f0; padding: 10px; border-radius: 8px; font-family: monospace;'>" . htmlspecialchars($xmlFirmado) . "</textarea>";
    echo "</div>";

} catch (Exception $e) {
    // Si falla la generación, firma o envío, nos avisará aquí en rojo
    echo "<div style='font-family: sans-serif; padding: 20px;'>";
    echo "<h2 style='color: red;'>❌ Ocurrió un error:</h2>";
    echo "<p><b>Detalle:</b> " . $e->getMessage() . "</p>";
    echo "</div>";
}