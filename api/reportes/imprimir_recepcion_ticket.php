<?php
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Headers: X-API-KEY, Origin, X-Requested-With, Content-Type, Accept, Access-Control-Request-Method");
header("Access-Control-Allow-Methods: GET, POST, OPTIONS, PUT, DELETE");
// Ajusta estas rutas según tu estructura de carpetas
require_once __DIR__ . '/../config/Database.php';
require_once __DIR__ . '/../models/Recepcion.php';

use Config\Database;
use Models\Recepcion;

$ticket = $_GET['ticket'] ?? '';
if (!$ticket) die("Error: No se especificó el número de ticket.");

$db = new Database();
$recepcionModel = new Recepcion();
$data = $recepcionModel->obtenerPorTicket($ticket);

if (!$data) die("Error: Recepción no encontrada.");

$saldo = $data['CostoEstimado'] - $data['Adelanto'];
?>
<!DOCTYPE html>
<html lang="es">
<head>
    <meta charset="UTF-8">
    <title>Ticket <?= $ticket ?></title>
    <style>
        body {
            font-family: 'Courier New', Courier, monospace;
            width: 74mm; /* Un poco menos de 80mm para margen seguro */
            margin: 2mm auto;
            color: #000;
            background: #fff;
            font-size: 12px;
        }
        .header { text-align: center; margin-bottom: 10px; }
        .title { font-size: 14px; font-weight: bold; }
        .subtitle { font-size: 10px; }

        .divider {
            border-top: 1px dashed #000;
            margin: 5px 0;
        }

        .section-title {
            font-weight: bold;
            text-align: center;
            font-size: 13px;
            margin: 5px 0;
        }

        .row { display: flex; font-size: 11px; margin-bottom: 2px; }
        .label { font-weight: bold; width: 60px; flex-shrink: 0; }
        .value { flex-grow: 1; }

        .money-table { width: 100%; font-size: 12px; margin-top: 5px; }
        .money-table td { padding: 2px 0; }
        .total-row { font-size: 14px; font-weight: bold; }

        .footer {
            text-align: center;
            font-size: 10px;
            margin-top: 15px;
        }

        @media print {
            @page { margin: 0; size: auto; }
            body { margin: 0 2mm; }
        }
    </style>
</head>
<body onload="window.print()">

<div class="header">
    <div class="title">KERNEL S.A.C</div>
    <div class="subtitle">RUC: 20573098146</div>
    <div class="subtitle">Av. Daniel alcides carrion #108 B - San Juan, Pasco</div>
    <div class="subtitle">Cel: 945 658 194</div>
</div>

<div class="divider"></div>

<div class="section-title">ORDEN: <?= $data['CodigoTicket'] ?></div>
<div style="text-align: center; font-size: 10px;">
    <?= date('d/m/Y h:i A', strtotime($data['FechaRecepcion'])) ?>
</div>

<div class="divider"></div>

<div class="row">
    <span class="label">Cliente:</span>
    <span class="value"><?= strtoupper($data['ClienteNombre']) ?></span>
</div>
<div class="row">
    <span class="label">Doc:</span>
    <span class="value"><?= $data['Documento'] ?></span>
</div>
<div class="row">
    <span class="label">Tel:</span>
    <span class="value"><?= $data['Telefono'] ?></span>
</div>

<div class="divider"></div>

<div class="row"><span class="label">Equipo:</span> <span class="value"><?= $data['Tipo'] ?></span></div>
<div class="row"><span class="label">Marca:</span> <span class="value"><?= $data['Marca'] ?></span></div>
<div class="row"><span class="label">Modelo:</span> <span class="value"><?= $data['Modelo'] ?></span></div>
<div class="row"><span class="label">Serie:</span> <span class="value"><?= $data['Serie'] ?></span></div>

<div class="divider"></div>

<div style="font-weight: bold; font-size: 11px;">FALLA REPORTADA:</div>
<div style="margin-bottom: 5px;"><?= $data['FallaCliente'] ?></div>

<div style="font-weight: bold; font-size: 11px;">ESTADO FÍSICO / OBS:</div>
<div style="margin-bottom: 5px;"><?= $data['EstadoFisico'] ?></div>

<div class="divider"></div>

<table class="money-table">
    <tr>
        <td>COSTO ESTIMADO</td>
        <td align="right">S/ <?= number_format($data['CostoEstimado'], 2) ?></td>
    </tr>
    <tr>
        <td>A CUENTA</td>
        <td align="right">S/ <?= number_format($data['Adelanto'], 2) ?></td>
    </tr>
    <tr class="total-row">
        <td>SALDO A PAGAR</td>
        <td align="right">S/ <?= number_format($saldo, 2) ?></td>
    </tr>
</table>

<div class="divider"></div>

<div class="footer">
    <p>Técnico: <?= $data['Tecnico'] ?></p>
    <p style="margin-top: 10px;">
        * El diagnóstico tiene validez de 15 días.<br>
        * Pasados 30 días se cobra almacenaje.
    </p>
    <p style="font-weight: bold; margin-top: 5px;">¡GRACIAS POR SU PREFERENCIA!</p>
</div>

</body>
</html>