<?php
namespace Utils;

use Exception;
use ZipArchive;
use DOMDocument;

class EnviadorSunat {

    // Rutas oficiales de SUNAT (Web Services)
    const URL_BETA = 'https://e-beta.sunat.gob.pe/ol-ti-itcpfegem-beta/billService';
    const URL_PRODUCCION = 'https://e-factura.sunat.gob.pe/ol-ti-itcpfegem/billService';

    public function enviarFactura($rutaXmlFirmado, $ruc, $usuarioSol, $claveSol, $entorno = 'beta') {
        if (!file_exists($rutaXmlFirmado)) {
            throw new Exception("No se encontró el XML firmado en: " . $rutaXmlFirmado);
        }

        // 1. Preparamos el nombre del archivo ZIP
        $nombreArchivoXml = basename($rutaXmlFirmado);
        $nombreBase = str_replace('.xml', '', $nombreArchivoXml); // Ej: 20100066603-01-F001-00000001
        $directorioDestino = dirname($rutaXmlFirmado);
        $rutaZip = $directorioDestino . '/' . $nombreBase . '.zip';

        // 2. Comprimimos el XML en un archivo ZIP (Requisito de SUNAT)
        $zip = new ZipArchive();
        if ($zip->open($rutaZip, ZipArchive::CREATE | ZipArchive::OVERWRITE) === TRUE) {
            $zip->addFile($rutaXmlFirmado, $nombreArchivoXml);
            $zip->close();
        } else {
            throw new Exception("Error al crear el archivo ZIP para SUNAT.");
        }

        // 3. Convertimos el ZIP a Base64 para enviarlo por internet
        $zipBase64 = base64_encode(file_get_contents($rutaZip));

        // 4. Armamos el "Sobre" SOAP con credenciales de seguridad (WS-Security)
        $xmlEnvelope = '<?xml version="1.0" encoding="UTF-8"?>
        <soapenv:Envelope xmlns:soapenv="http://schemas.xmlsoap.org/soap/envelope/" xmlns:ser="http://service.sunat.gob.pe" xmlns:wsse="http://docs.oasis-open.org/wss/2004/01/oasis-200401-wss-wssecurity-secext-1.0.xsd">
            <soapenv:Header>
                <wsse:Security>
                    <wsse:UsernameToken>
                        <wsse:Username>' . $ruc . $usuarioSol . '</wsse:Username>
                        <wsse:Password>' . $claveSol . '</wsse:Password>
                    </wsse:UsernameToken>
                </wsse:Security>
            </soapenv:Header>
            <soapenv:Body>
                <ser:sendBill>
                    <fileName>' . $nombreBase . '.zip</fileName>
                    <contentFile>' . $zipBase64 . '</contentFile>
                </ser:sendBill>
            </soapenv:Body>
        </soapenv:Envelope>';

        // 5. Definimos a qué entorno enviarlo
        $url = ($entorno === 'produccion') ? self::URL_PRODUCCION : self::URL_BETA;

        // 6. Enviamos la petición a SUNAT usando cURL
        $ch = curl_init($url);
        curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);
        curl_setopt($ch, CURLOPT_CUSTOMREQUEST, "POST");
        curl_setopt($ch, CURLOPT_POSTFIELDS, $xmlEnvelope);
        curl_setopt($ch, CURLOPT_HTTPHEADER, [
            'Content-Type: text/xml; charset=utf-8',
            'SOAPAction: urn:sendBill'
        ]);
        // Desactivamos la verificación estricta SSL para evitar problemas locales
        curl_setopt($ch, CURLOPT_SSL_VERIFYPEER, false);
        curl_setopt($ch, CURLOPT_SSL_VERIFYHOST, false);

        $response = curl_exec($ch);
        $httpCode = curl_getinfo($ch, CURLINFO_HTTP_CODE);
        curl_close($ch);

        if ($httpCode !== 200 || !$response) {
            throw new Exception("Error al conectar con SUNAT (HTTP $httpCode). Respuesta: " . htmlspecialchars($response));
        }

        // 7. Procesamos la respuesta de SUNAT
        return $this->procesarRespuesta($response, $directorioDestino, $nombreBase);
    }

    private function procesarRespuesta($soapResponse, $directorioDestino, $nombreBase) {
        $doc = new DOMDocument();
        $doc->loadXML($soapResponse);

        // A. Verificar si SUNAT nos devolvió un ERROR (Fault)
        $faultcode = $doc->getElementsByTagName('faultcode');
        if ($faultcode->length > 0) {
            $faultstring = $doc->getElementsByTagName('faultstring')->item(0)->nodeValue;
            $codigoError = $faultcode->item(0)->nodeValue;
            throw new Exception("SUNAT RECHAZÓ EL COMPROBANTE: [$codigoError] $faultstring");
        }

        // B. Extraer el CDR (Constancia de Recepción) si fue aceptado
        $applicationResponse = $doc->getElementsByTagName('applicationResponse');
        if ($applicationResponse->length > 0) {
            $cdrBase64 = $applicationResponse->item(0)->nodeValue;

            // Guardar el ZIP del CDR (SUNAT le pone "R-" al inicio)
            $rutaCdrZip = $directorioDestino . '/R-' . $nombreBase . '.zip';
            file_put_contents($rutaCdrZip, base64_decode($cdrBase64));

            return [
                'exito' => true,
                'mensaje' => '¡Factura ACEPTADA por SUNAT!',
                'ruta_cdr' => $rutaCdrZip
            ];
        }

        throw new Exception("Respuesta de SUNAT irreconocible. No se encontró el CDR.");
    }
}