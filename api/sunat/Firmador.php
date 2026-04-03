<?php
namespace Utils;

use DOMDocument;
use Exception;

class Firmador {

    /**
     * @throws \DOMException
     */
    public function firmarXml($xmlString, $rutaPfx, $passwordPfx) {
        if (!file_exists($rutaPfx)) {
            throw new Exception("No se encontró el certificado en la ruta: " . $rutaPfx);
        }

        // 1. Leer el archivo PFX y obtener llaves
        $pfxContent = file_get_contents($rutaPfx);
        $certData = [];
        if (!openssl_pkcs12_read($pfxContent, $certData, $passwordPfx)) {
            throw new Exception("Error al leer el certificado PFX.");
        }

        $privateKey = openssl_pkey_get_private($certData['pkey']);
        $certLimpiado = str_replace([
            "-----BEGIN CERTIFICATE-----",
            "-----END CERTIFICATE-----",
            "\r", "\n"
        ], "", $certData['cert']);

        // 2. Cargar el XML en el motor DOM de PHP
        $doc = new DOMDocument();
        $doc->formatOutput = false;
        $doc->preserveWhiteSpace = true;
        $doc->loadXML($xmlString);

        // 3. Obtener el Hash (DigestValue) del documento original
        $xmlCanonical = $doc->C14N();
        $digestValue = base64_encode(hash('sha256', $xmlCanonical, true));

        // 4. Construir la estructura de la firma usando nodos DOM nativos
        $signatureNode = $doc->createElementNS('http://www.w3.org/2000/09/xmldsig#', 'ds:Signature');
        $signatureNode->setAttribute('Id', 'SignIMM');

        $signedInfoNode = $doc->createElementNS('http://www.w3.org/2000/09/xmldsig#', 'ds:SignedInfo');

        $canonicalizationMethodNode = $doc->createElementNS('http://www.w3.org/2000/09/xmldsig#', 'ds:CanonicalizationMethod');
        $canonicalizationMethodNode->setAttribute('Algorithm', 'http://www.w3.org/TR/2001/REC-xml-c14n-20010315');
        $signedInfoNode->appendChild($canonicalizationMethodNode);

        $signatureMethodNode = $doc->createElementNS('http://www.w3.org/2000/09/xmldsig#', 'ds:SignatureMethod');
        $signatureMethodNode->setAttribute('Algorithm', 'http://www.w3.org/2001/04/xmldsig-more#rsa-sha256');
        $signedInfoNode->appendChild($signatureMethodNode);

        $referenceNode = $doc->createElementNS('http://www.w3.org/2000/09/xmldsig#', 'ds:Reference');
        $referenceNode->setAttribute('URI', '');

        $transformsNode = $doc->createElementNS('http://www.w3.org/2000/09/xmldsig#', 'ds:Transforms');
        $transformNode = $doc->createElementNS('http://www.w3.org/2000/09/xmldsig#', 'ds:Transform');
        $transformNode->setAttribute('Algorithm', 'http://www.w3.org/2000/09/xmldsig#enveloped-signature');
        $transformsNode->appendChild($transformNode);
        $referenceNode->appendChild($transformsNode);

        $digestMethodNode = $doc->createElementNS('http://www.w3.org/2000/09/xmldsig#', 'ds:DigestMethod');
        $digestMethodNode->setAttribute('Algorithm', 'http://www.w3.org/2001/04/xmlenc#sha256');
        $referenceNode->appendChild($digestMethodNode);

        $digestValueNode = $doc->createElementNS('http://www.w3.org/2000/09/xmldsig#', 'ds:DigestValue', $digestValue);
        $referenceNode->appendChild($digestValueNode);

        $signedInfoNode->appendChild($referenceNode);
        $signatureNode->appendChild($signedInfoNode);

        // 5. Inyectar el nodo al documento ANTES de firmar (Crucial para heredar los namespaces)
        $extensionContentNodes = $doc->getElementsByTagName('ExtensionContent');
        if ($extensionContentNodes->length > 0) {
            $extensionContentNodes->item(0)->appendChild($signatureNode);
        } else {
            throw new Exception("No se encontró la etiqueta ExtensionContent.");
        }

        // 6. Extraer el nodo SignedInfo convertido a formato matemático estricto (C14N)
        $signedInfoC14N = $signedInfoNode->C14N();

        // 7. Firmar criptográficamente
        $signatureValue = '';
        openssl_sign($signedInfoC14N, $signatureValue, $privateKey, OPENSSL_ALGO_SHA256);
        $signatureValueBase64 = base64_encode($signatureValue);

        // 8. Agregar el valor de la firma y el certificado al documento
        $signatureValueNode = $doc->createElementNS('http://www.w3.org/2000/09/xmldsig#', 'ds:SignatureValue', $signatureValueBase64);
        $signatureNode->appendChild($signatureValueNode);

        $keyInfoNode = $doc->createElementNS('http://www.w3.org/2000/09/xmldsig#', 'ds:KeyInfo');
        $x509DataNode = $doc->createElementNS('http://www.w3.org/2000/09/xmldsig#', 'ds:X509Data');
        $x509CertificateNode = $doc->createElementNS('http://www.w3.org/2000/09/xmldsig#', 'ds:X509Certificate', $certLimpiado);

        $x509DataNode->appendChild($x509CertificateNode);
        $keyInfoNode->appendChild($x509DataNode);
        $signatureNode->appendChild($keyInfoNode);

        // 9. Devolver el XML impecable
        return $doc->saveXML();
    }
}