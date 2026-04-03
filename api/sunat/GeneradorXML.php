<?php
namespace Utils;

use DOMDocument;

class GeneradorXML {

    /**
     * Genera el XML UBL 2.1 para una Factura Electrónica
     * @throws \DOMException
     */
    public function crearFactura($emisor, $cliente, $comprobante, $detalles) {
        $doc = new DOMDocument('1.0', 'utf-8');
        $doc->formatOutput = false;

        // 2. NODO RAÍZ (Invoice) Y NAMESPACES
        $invoice = $doc->createElement('Invoice');
        $invoice->setAttribute('xmlns', 'urn:oasis:names:specification:ubl:schema:xsd:Invoice-2');
        $invoice->setAttribute('xmlns:cac', 'urn:oasis:names:specification:ubl:schema:xsd:CommonAggregateComponents-2');
        $invoice->setAttribute('xmlns:cbc', 'urn:oasis:names:specification:ubl:schema:xsd:CommonBasicComponents-2');
        $invoice->setAttribute('xmlns:ccts', 'urn:un:unece:uncefact:documentation:2');
        $invoice->setAttribute('xmlns:ds', 'http://www.w3.org/2000/09/xmldsig#');
        $invoice->setAttribute('xmlns:ext', 'urn:oasis:names:specification:ubl:schema:xsd:CommonExtensionComponents-2');
        $invoice->setAttribute('xmlns:qdt', 'urn:oasis:names:specification:ubl:schema:xsd:QualifiedDatatypes-2');
        $invoice->setAttribute('xmlns:udt', 'urn:un:unece:uncefact:data:specification:UnqualifiedDataTypesSchemaModule:2');
        $doc->appendChild($invoice);

        // 3. ESPACIO PARA LA FIRMA DIGITAL
        $ublExtensions = $doc->createElement('ext:UBLExtensions');
        $ublExtension = $doc->createElement('ext:UBLExtension');
        $extensionContent = $doc->createElement('ext:ExtensionContent');
        $ublExtension->appendChild($extensionContent);
        $ublExtensions->appendChild($ublExtension);
        $invoice->appendChild($ublExtensions);

        // 4. DATOS DEL COMPROBANTE
        $invoice->appendChild($doc->createElement('cbc:UBLVersionID', '2.1'));
        $invoice->appendChild($doc->createElement('cbc:CustomizationID', '2.0'));
        $invoice->appendChild($doc->createElement('cbc:ID', $comprobante['serie'] . '-' . $comprobante['correlativo']));
        $invoice->appendChild($doc->createElement('cbc:IssueDate', $comprobante['fecha_emision']));
        $invoice->appendChild($doc->createElement('cbc:IssueTime', $comprobante['hora_emision']));

        // ---> SOLUCIÓN ERROR 3205: TIPO DE OPERACIÓN EN EL ATRIBUTO LISTID <---
        $invoiceTypeCode = $doc->createElement('cbc:InvoiceTypeCode', '01'); // 01 = Factura (Catálogo 01)
        $invoiceTypeCode->setAttribute('listID', '0101'); // 0101 = Venta Interna (Catálogo 51)
        $invoiceTypeCode->setAttribute('listAgencyName', 'PE:SUNAT');
        $invoiceTypeCode->setAttribute('listName', 'Tipo de Documento');
        $invoiceTypeCode->setAttribute('listURI', 'urn:pe:gob:sunat:cpe:see:gem:catalogos:catalogo01');
        $invoiceTypeCode->setAttribute('name', 'Tipo de Operacion');
        $invoice->appendChild($invoiceTypeCode);
        // -----------------------------------------------------------------------

        $documentCurrencyCode = $doc->createElement('cbc:DocumentCurrencyCode', $comprobante['moneda']);
        $documentCurrencyCode->setAttribute('listID', 'ISO 4217 Alpha');
        $documentCurrencyCode->setAttribute('listName', 'Currency');
        $documentCurrencyCode->setAttribute('listAgencyName', 'United Nations Economic Commission for Europe');
        $invoice->appendChild($documentCurrencyCode);

        // ==========================================================
        // 5. DATOS DEL EMISOR (Tu Taller) - ESTRUCTURA UBL 2.1 PURA
        // ==========================================================
        $supplier = $doc->createElement('cac:AccountingSupplierParty');
        $party = $doc->createElement('cac:Party');

        // 5.1 Identificación del Emisor (RUC Obligatorio)
        $partyIdentification = $doc->createElement('cac:PartyIdentification');
        $partyId = $doc->createElement('cbc:ID', $emisor['RUC']);
        $partyId->setAttribute('schemeID', '6'); // 6 = RUC
        $partyIdentification->appendChild($partyId);
        $party->appendChild($partyIdentification);

        // 5.2 Razón Social y Domicilio Fiscal
        $partyLegalEntity = $doc->createElement('cac:PartyLegalEntity');
        $partyLegalEntity->appendChild($doc->createElement('cbc:RegistrationName', $emisor['RazonSocial']));

        $address = $doc->createElement('cac:RegistrationAddress');
        $address->appendChild($doc->createElement('cbc:AddressTypeCode', '0000'));
        $partyLegalEntity->appendChild($address);

        $party->appendChild($partyLegalEntity);
        $supplier->appendChild($party);
        $invoice->appendChild($supplier);

        // ==========================================================
        // 6. DATOS DEL CLIENTE - ESTRUCTURA UBL 2.1 PURA
        // ==========================================================
        $customer = $doc->createElement('cac:AccountingCustomerParty');
        $customerParty = $doc->createElement('cac:Party');

        // 6.1 Identificación del Cliente (RUC Obligatorio por ser Factura)
        $customerIdentification = $doc->createElement('cac:PartyIdentification');
        $customerId = $doc->createElement('cbc:ID', $cliente['ruc']);
        $customerId->setAttribute('schemeID', '6'); // 6 = RUC
        $customerIdentification->appendChild($customerId);
        $customerParty->appendChild($customerIdentification);

        // 6.2 Razón Social del Cliente
        $customerLegalEntity = $doc->createElement('cac:PartyLegalEntity');
        $customerLegalEntity->appendChild($doc->createElement('cbc:RegistrationName', $cliente['razon_social']));
        $customerParty->appendChild($customerLegalEntity);

        $customer->appendChild($customerParty);
        $invoice->appendChild($customer);
        $paymentTerms = $doc->createElement('cac:PaymentTerms');
        $paymentTerms->appendChild($doc->createElement('cbc:ID', 'FormaPago'));
        $paymentTerms->appendChild($doc->createElement('cbc:PaymentMeansID', 'Contado'));
        $invoice->appendChild($paymentTerms);
        // 7. TOTALES DE IMPUESTOS (IGV)
        $taxTotal = $doc->createElement('cac:TaxTotal');
        $taxAmount = $doc->createElement('cbc:TaxAmount', number_format($comprobante['total_igv'], 2, '.', ''));
        $taxAmount->setAttribute('currencyID', $comprobante['moneda']);
        $taxTotal->appendChild($taxAmount);

        $taxSubtotal = $doc->createElement('cac:TaxSubtotal');
        $taxableAmount = $doc->createElement('cbc:TaxableAmount', number_format($comprobante['total_gravadas'], 2, '.', ''));
        $taxableAmount->setAttribute('currencyID', $comprobante['moneda']);
        $taxSubtotal->appendChild($taxableAmount);

        $taxSubtotal->appendChild($taxAmount->cloneNode(true));

        $taxCategory = $doc->createElement('cac:TaxCategory');
        $taxScheme = $doc->createElement('cac:TaxScheme');
        $taxScheme->appendChild($doc->createElement('cbc:ID', '1000'));
        $taxScheme->appendChild($doc->createElement('cbc:Name', 'IGV'));
        $taxScheme->appendChild($doc->createElement('cbc:TaxTypeCode', 'VAT'));
        $taxCategory->appendChild($taxScheme);
        $taxSubtotal->appendChild($taxCategory);
        $taxTotal->appendChild($taxSubtotal);
        $invoice->appendChild($taxTotal);

        // 8. TOTAL A PAGAR
        $legalMonetaryTotal = $doc->createElement('cac:LegalMonetaryTotal');

        // 8.1 Total Valor de Venta (Subtotal sin IGV) -> ESTO RESOLVERÁ EL ERROR 3288
        $lineExtAmount = $doc->createElement('cbc:LineExtensionAmount', number_format($comprobante['total_gravadas'], 2, '.', ''));
        $lineExtAmount->setAttribute('currencyID', $comprobante['moneda']);
        $legalMonetaryTotal->appendChild($lineExtAmount);

        // 8.2 Total Precio de Venta (Total con IGV)
        $taxInclusiveAmount = $doc->createElement('cbc:TaxInclusiveAmount', number_format($comprobante['total_pagar'], 2, '.', ''));
        $taxInclusiveAmount->setAttribute('currencyID', $comprobante['moneda']);
        $legalMonetaryTotal->appendChild($taxInclusiveAmount);

        // 8.3 Importe Total a Pagar
        $payableAmount = $doc->createElement('cbc:PayableAmount', number_format($comprobante['total_pagar'], 2, '.', ''));
        $payableAmount->setAttribute('currencyID', $comprobante['moneda']);
        $legalMonetaryTotal->appendChild($payableAmount);

        $invoice->appendChild($legalMonetaryTotal);

        // 9. LÍNEAS DE DETALLE
        $itemId = 1;
        foreach ($detalles as $item) {
            $invoiceLine = $doc->createElement('cac:InvoiceLine');
            $invoiceLine->appendChild($doc->createElement('cbc:ID', $itemId));

            $quantity = $doc->createElement('cbc:InvoicedQuantity', number_format($item['cantidad'], 2, '.', ''));
            $quantity->setAttribute('unitCode', $item['unidad_medida']);
            $invoiceLine->appendChild($quantity);

            $lineExtensionAmount = $doc->createElement('cbc:LineExtensionAmount', number_format($item['subtotal'], 2, '.', ''));
            $lineExtensionAmount->setAttribute('currencyID', $comprobante['moneda']);
            $invoiceLine->appendChild($lineExtensionAmount);

            $pricing = $doc->createElement('cac:PricingReference');
            $altCondition = $doc->createElement('cac:AlternativeConditionPrice');
            $priceAmount = $doc->createElement('cbc:PriceAmount', number_format($item['precio_unitario_con_igv'], 2, '.', ''));
            $priceAmount->setAttribute('currencyID', $comprobante['moneda']);
            $altCondition->appendChild($priceAmount);
            $altCondition->appendChild($doc->createElement('cbc:PriceTypeCode', '01'));
            $pricing->appendChild($altCondition);
            $invoiceLine->appendChild($pricing);

            $lineTaxTotal = $doc->createElement('cac:TaxTotal');
            $lineTaxAmount = $doc->createElement('cbc:TaxAmount', number_format($item['precio_unitario_con_igv'] - $item['precio_unitario_sin_igv'], 2, '.', ''));
            $lineTaxAmount->setAttribute('currencyID', $comprobante['moneda']);
            $lineTaxTotal->appendChild($lineTaxAmount);

            $lineTaxSubtotal = $doc->createElement('cac:TaxSubtotal');
            $lineTaxableAmount = $doc->createElement('cbc:TaxableAmount', number_format($item['precio_unitario_sin_igv'], 2, '.', ''));
            $lineTaxableAmount->setAttribute('currencyID', $comprobante['moneda']);
            $lineTaxSubtotal->appendChild($lineTaxableAmount);
            $lineTaxSubtotal->appendChild($lineTaxAmount->cloneNode(true));

            $lineTaxCategory = $doc->createElement('cac:TaxCategory');
            $lineTaxCategory->appendChild($doc->createElement('cbc:Percent', '18.00'));
            $lineTaxCategory->appendChild($doc->createElement('cbc:TaxExemptionReasonCode', '10'));
            $lineTaxScheme = $doc->createElement('cac:TaxScheme');
            $lineTaxScheme->appendChild($doc->createElement('cbc:ID', '1000'));
            $lineTaxScheme->appendChild($doc->createElement('cbc:Name', 'IGV'));
            $lineTaxScheme->appendChild($doc->createElement('cbc:TaxTypeCode', 'VAT'));
            $lineTaxCategory->appendChild($lineTaxScheme);

            $lineTaxSubtotal->appendChild($lineTaxCategory);
            $lineTaxTotal->appendChild($lineTaxSubtotal);
            $invoiceLine->appendChild($lineTaxTotal);

            $itemNode = $doc->createElement('cac:Item');
            $itemNode->appendChild($doc->createElement('cbc:Description', htmlspecialchars($item['descripcion'])));
            $invoiceLine->appendChild($itemNode);

            $priceNode = $doc->createElement('cac:Price');
            $pAmount = $doc->createElement('cbc:PriceAmount', number_format($item['precio_unitario_sin_igv'], 2, '.', ''));
            $pAmount->setAttribute('currencyID', $comprobante['moneda']);
            $priceNode->appendChild($pAmount);
            $invoiceLine->appendChild($priceNode);

            $invoice->appendChild($invoiceLine);
            $itemId++;
        }

        return $doc->saveXML();
    }
}