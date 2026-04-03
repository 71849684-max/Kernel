<?php
require_once __DIR__ . '/../config/Database.php';
require_once __DIR__ . '/../models/Recepcion.php';

use Config\Database;
use Models\Recepcion;

$ticket = $_GET['ticket'] ?? '';
if (!$ticket) die("Ticket no especificado");

$db = new Database();
$recepcionModel = new Recepcion();
$data = $recepcionModel->obtenerPorTicket($ticket);

if (!$data) die("Recepción no encontrada");

$saldo = $data['CostoEstimado'] - $data['Adelanto'];
?>
<!DOCTYPE html>
<html lang="es">
<head>
    <meta charset="UTF-8">
    <title>Orden de Servicio - <?= $ticket ?></title>
    <style>
        body {
            font-family: Arial, Helvetica, sans-serif;
            font-size: 12px;
            color: #333;
            margin: 0;
            padding: 30px;
        }
        .container {
            width: 100%;
            max-width: 210mm; /* Ancho A4 */
            margin: 0 auto;
        }

        /* Header */
        .header { display: flex; justify-content: space-between; border-bottom: 3px solid #2563eb; padding-bottom: 15px; margin-bottom: 25px; }
        .company h1 { margin: 0; color: #1e40af; font-size: 24px; text-transform: uppercase; }
        .company p { margin: 2px 0; color: #666; }

        .ticket-box {
            text-align: center;
            border: 2px solid #2563eb;
            padding: 10px 20px;
            border-radius: 8px;
            background: #eff6ff;
        }
        .ticket-label { font-size: 10px; font-weight: bold; color: #1e40af; letter-spacing: 1px; }
        .ticket-number { font-size: 20px; font-weight: bold; color: #000; margin: 5px 0; }

        /* Grid Layout */
        .grid { display: grid; grid-template-columns: 1fr 1fr; gap: 30px; margin-bottom: 20px; }

        .panel { border: 1px solid #e5e7eb; border-radius: 8px; padding: 15px; }
        .panel-title {
            font-weight: bold;
            color: #1e40af;
            border-bottom: 1px solid #e5e7eb;
            padding-bottom: 5px;
            margin-bottom: 10px;
            text-transform: uppercase;
            font-size: 11px;
        }

        .row { margin-bottom: 6px; display: flex; }
        .label { font-weight: bold; width: 100px; color: #4b5563; }
        .value { flex: 1; color: #111; }

        /* Areas de texto grandes */
        .full-width-panel { margin-bottom: 20px; border: 1px solid #e5e7eb; border-radius: 8px; padding: 15px; }
        .text-content { min-height: 40px; background: #f9fafb; padding: 10px; border-radius: 4px; border: 1px solid #f3f4f6; }

        /* Costos */
        .costs-section { display: flex; justify-content: flex-end; margin-top: 10px; }
        .costs-box { width: 300px; background: #f8fafc; border: 1px solid #e2e8f0; padding: 15px; border-radius: 8px; }
        .cost-row { display: flex; justify-content: space-between; margin-bottom: 8px; font-size: 13px; }
        .cost-total { border-top: 2px solid #cbd5e1; padding-top: 8px; font-weight: bold; font-size: 16px; color: #1e40af; }

        /* Footer */
        .footer { margin-top: 60px; border-top: 1px solid #e5e7eb; padding-top: 15px; font-size: 10px; color: #6b7280; text-align: center; }

        .signatures { display: flex; justify-content: space-around; margin-top: 60px; margin-bottom: 20px; }
        .sign-box { border-top: 1px solid #000; width: 35%; text-align: center; padding-top: 5px; font-weight: bold; }

        @media print {
            body { padding: 0; margin: 15mm; }
            .no-print { display: none; }
        }
    </style>
</head>
<body onload="window.print()">
<div class="container">
    <div class="header">
        <div class="company">
            <h1>KERNEL S.A.C</h1>
            <p>RUC: 20573098146</p>
            <p>Dirección: Av. Daniel alcides carrion #108 B - San Juan, Pasco</p>
            <p>Email: ventas@kernelsac.com | Tel: 945 658 194</p>
        </div>
        <div class="ticket-box">
            <div class="ticket-label">ORDEN DE SERVICIO</div>
            <div class="ticket-number"><?= $data['CodigoTicket'] ?></div>
            <div style="font-size: 11px;">Fecha: <?= date('d/m/Y', strtotime($data['FechaRecepcion'])) ?></div>
        </div>
    </div>

    <div class="grid">
        <div class="panel">
            <div class="panel-title">DATOS DEL CLIENTE</div>
            <div class="row"><span class="label">Cliente:</span> <span class="value"><?= $data['ClienteNombre'] ?></span></div>
            <div class="row"><span class="label">Documento:</span> <span class="value"><?= $data['Documento'] ?></span></div>
            <div class="row"><span class="label">Teléfono:</span> <span class="value"><?= $data['Telefono'] ?></span></div>
            <div class="row"><span class="label">Dirección:</span> <span class="value"><?= $data['Direccion'] ?></span></div>
        </div>

        <div class="panel">
            <div class="panel-title">DATOS DEL EQUIPO</div>
            <div class="row"><span class="label">Tipo:</span> <span class="value"><?= $data['Tipo'] ?></span></div>
            <div class="row"><span class="label">Marca:</span> <span class="value"><?= $data['Marca'] ?></span></div>
            <div class="row"><span class="label">Modelo:</span> <span class="value"><?= $data['Modelo'] ?></span></div>
            <div class="row"><span class="label">Serie/IMEI:</span> <span class="value"><?= $data['Serie'] ?></span></div>
            <div class="row"><span class="label">Contraseña:</span> <span class="value"><?= $data['Contrasena'] ?></span></div>
        </div>
    </div>

    <div class="full-width-panel">
        <div class="panel-title">DIAGNÓSTICO Y ESTADO</div>

        <div style="margin-bottom: 10px;">
            <span class="label">Falla Reportada:</span>
            <div class="text-content"><?= $data['FallaCliente'] ?></div>
        </div>

        <div>
            <span class="label">Estado Físico / Observaciones:</span>
            <div class="text-content"><?= $data['EstadoFisico'] ?></div>
        </div>
    </div>

    <div class="grid" style="align-items: start;">
        <div style="font-size: 12px; color: #555;">
            <p><strong>Fecha Promesa de Entrega:</strong> <br>
                <?= $data['FechaEstimada'] ? date('d/m/Y h:i A', strtotime($data['FechaEstimada'])) : 'Por confirmar' ?></p>

            <p><strong>Técnico Responsable:</strong> <br>
                <?= $data['Tecnico'] ?></p>
        </div>

        <div class="costs-box">
            <div class="cost-row">
                <span>Costo Estimado:</span>
                <span>S/ <?= number_format($data['CostoEstimado'], 2) ?></span>
            </div>
            <div class="cost-row">
                <span>A Cuenta / Adelanto:</span>
                <span>S/ <?= number_format($data['Adelanto'], 2) ?></span>
            </div>
            <div class="cost-row cost-total">
                <span>SALDO PENDIENTE:</span>
                <span>S/ <?= number_format($saldo, 2) ?></span>
            </div>
        </div>
    </div>

    <div class="signatures">
        <div class="sign-box">FIRMA DEL CLIENTE</div>
        <div class="sign-box">RECIBIDO POR (TALLER)</div>
    </div>

    <div class="footer">
        <strong>TÉRMINOS Y CONDICIONES</strong>
        <p>1. La empresa no se responsabiliza por pérdida de información (fotos, contactos, etc). Se recomienda backup previo.</p>
        <p>2. Equipos no recogidos en 30 días serán trasladados a almacén con un costo diario de S/ 2.00.</p>
        <p>3. La garantía cubre exclusivamente la mano de obra del servicio realizado.</p>
    </div>
</div>
</body>
</html>