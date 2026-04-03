<?php
// Agregamos '/../' para salir de 'reportes' y encontrar la carpeta 'config'
require_once __DIR__ . '/../config/Database.php';

use Config\Database;
// Se eliminó la línea "use PDO;" para evitar el Warning

$ticket = $_GET['ticket'] ?? '';
if (!$ticket) die("Error: No se especificó el número de ticket.");

try {
    $db = new Database();
    $conn = $db->connect();
    $query = "EXEC uspBuscarTicketCaja @CodigoTicket = :codigo";
    $stmt = $conn->prepare($query);
    $stmt->bindParam(':codigo', $ticket);
    $stmt->execute();
    $data = $stmt->fetch(\PDO::FETCH_ASSOC);

    if (!$data) die("Error: Ticket no encontrado o no existe.");

    $costoTotal = (float)$data['costoTotal'];
    $adelanto = (float)$data['adelanto'];
    $saldo = (float)$data['saldo'];
    $estado = (int)$data['estado'];

    $tituloTicket = ($estado === 4) ? "COMPROBANTE DE PAGO" : "PRE-CUENTA DE SERVICIO";

} catch (Exception $e) {
    die("Error de base de datos: " . $e->getMessage());
}
?>
<!DOCTYPE html>
<html lang="es">
<head>
    <meta charset="UTF-8">
    <title>Comprobante <?= $data['codigo'] ?></title>
    <style>
        body {
            font-family: 'Courier New', Courier, monospace;
            width: 74mm;
            margin: 0 auto;
            color: #000;
            background: #fff;
            font-size: 12px;
            padding: 5mm 2mm;
        }
        .header { text-align: center; margin-bottom: 10px; }
        .title { font-size: 16px; font-weight: bold; }
        .subtitle { font-size: 11px; margin-top: 2px; }

        .divider {
            border-top: 1px dashed #000;
            margin: 8px 0;
        }

        .section-title {
            font-weight: bold;
            text-align: center;
            font-size: 14px;
            margin: 8px 0;
        }

        .row { display: flex; font-size: 12px; margin-bottom: 3px; }
        .label { font-weight: bold; width: 65px; flex-shrink: 0; }
        .value { flex-grow: 1; }

        .text-block { font-size: 11px; margin-bottom: 5px; margin-top: 2px; text-transform: uppercase; }

        .money-table { width: 100%; font-size: 13px; margin-top: 10px; }
        .money-table td { padding: 3px 0; }
        .total-row { font-size: 15px; font-weight: bold; border-top: 1px dashed #000; }

        .footer {
            text-align: center;
            font-size: 10px;
            margin-top: 20px;
        }

        @media print {
            @page { margin: 0; size: 80mm auto; }
            body { margin: 0; padding: 2mm; }
        }
    </style>
</head>
<body onload="window.print()">

<div class="header">
    <div class="title">KERNEL S.A.C</div>
    <div class="subtitle">RUC: 20573098146</div>
    <div class="subtitle">Av. Daniel Alcides Carrión #108 B</div>
    <div class="subtitle">San Juan, Pasco</div>
    <div class="subtitle">Cel: 945 658 194</div>
</div>

<div class="divider"></div>

<div class="section-title"><?= $tituloTicket ?></div>
<div style="text-align: center; font-size: 12px; font-weight: bold;">
    TICKET: <?= $data['codigo'] ?>
</div>
<div style="text-align: center; font-size: 11px; margin-top: 3px;">
    Fecha: <?= date('d/m/Y h:i A') ?>
</div>

<div class="divider"></div>

<div class="row">
    <span class="label">Cliente:</span>
    <span class="value"><?= strtoupper($data['cliente']) ?></span>
</div>
<div class="row">
    <span class="label">Tel:</span>
    <span class="value"><?= $data['telefono'] ?: 'S/T' ?></span>
</div>

<div class="divider"></div>

<div class="row">
    <span class="label">Equipo:</span>
    <span class="value"><?= strtoupper($data['equipo']) ?></span>
</div>

<div class="divider"></div>

<div style="font-weight: bold; font-size: 12px;">TRABAJO REALIZADO:</div>
<div class="text-block"><?= $data['diagnostico'] ?></div>

<div class="divider"></div>

<table class="money-table">
    <tr>
        <td>COSTO TOTAL</td>
        <td align="right">S/ <?= number_format($costoTotal, 2) ?></td>
    </tr>
    <tr>
        <td>A CUENTA</td>
        <td align="right">S/ <?= number_format($adelanto, 2) ?></td>
    </tr>
    <tr class="total-row">
        <td style="padding-top: 5px;">SALDO PENDIENTE</td>
        <td align="right" style="padding-top: 5px;">S/ <?= number_format($saldo, 2) ?></td>
    </tr>
</table>

<div class="divider"></div>

<div class="footer">
    <?php if($estado === 4): ?>
        <p style="font-size: 14px; font-weight: bold; border: 1px solid #000; padding: 5px; margin-bottom: 10px;">
            PAGADO Y ENTREGADO
        </p>
    <?php endif; ?>

    <p>La garantía cubre exclusivamente la mano de obra del servicio técnico detallado arriba.</p>
    <p style="font-weight: bold; font-size: 12px; margin-top: 10px;">¡GRACIAS POR SU PREFERENCIA!</p>
</div>

</body>
</html>