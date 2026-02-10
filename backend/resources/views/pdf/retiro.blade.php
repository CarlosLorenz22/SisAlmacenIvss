<!DOCTYPE html>
<html lang="es">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Comprobante de Retiro - {{ $retiro->nota_entrega }}</title>
    <style>
        * {
            margin: 0;
            padding: 0;
            box-sizing: border-box;
        }
        
        body {
            font-family: Arial, sans-serif;
            font-size: 9pt;
            line-height: 1.3;
            padding: 15px;
        }
        
        .header {
            text-align: center;
            margin-bottom: 15px;
        }
        
        .header img {
            width: 100%;
            max-width: 700px;
            height: auto;
        }
        
        .info-section {
            margin-bottom: 10px;
        }
        
        .info-line {
            margin-bottom: 5px;
            line-height: 1.4;
        }
        
        .label {
            font-weight: bold;
            display: inline-block;
        }
        
        .content {
            margin-top: 15px;
        }
        
        .content p {
            text-align: justify;
            margin-bottom: 10px;
            line-height: 1.5;
        }
        
        table {
            width: 100%;
            border-collapse: collapse;
            margin-top: 12px;
            margin-bottom: 12px;
        }
        
        table th, table td {
            border: 1px solid #000;
            padding: 6px;
            text-align: center;
            font-size: 9pt;
        }
        
        table th {
            background-color: #f0f0f0;
            font-weight: bold;
        }
        
        .vehicle-info {
            margin-top: 12px;
            padding: 10px;
            border: 1px solid #ccc;
            background-color: #f9f9f9;
        }
        
        .vehicle-info h3 {
            margin-bottom: 8px;
            font-size: 10pt;
            color: #333;
        }
        
        .two-columns {
            display: table;
            width: 100%;
            margin-top: 8px;
        }
        
        .column {
            display: table-cell;
            width: 50%;
            vertical-align: top;
            padding-right: 10px;
        }
        
        .field-row {
            margin-bottom: 4px;
            line-height: 1.4;
        }
        
        .field-label {
            font-weight: bold;
            display: inline;
            margin-right: 3px;
        }
        
        .field-value {
            display: inline;
        }
    </style>
</head>
<body>
    <div class="header">
        <img src="{{ public_path('membrete2.jpg') }}" alt="Membrete">
        <div style="text-align: right; margin-top: 10px; margin-bottom: 20px;">
            <p style="font-size: 10pt; color: #666; margin: 0;">
                No. {{ str_pad($retiro->id_movimiento_retiro, 15, '0', STR_PAD_LEFT) }}
            </p>
        </div>
    </div>

    <div class="info-section">
        <div class="info-line">
            <span class="label">CARACAS,</span> {{ \Carbon\Carbon::parse($retiro->fecha_movimiento)->format('d/m/Y') }}
        </div>
        <div class="info-line">
            <span class="label">Ciudadano (a):</span>
        </div>
        <div class="info-line">
            <span class="label">DR(A). {{ strtoupper($retiro->nombre_ciudadano ?? 'N/A') }}</span>
        </div>
        <div class="info-line">
            <span class="label">SERVICIO:</span>
        </div>
        <div class="info-line">
            <span class="label">{{ strtoupper($retiro->nombre_institucion ?? 'N/A') }}</span>
        </div>
    </div>

    <div class="content">
        <p>
            Se hace constar que el día {{ \Carbon\Carbon::parse($retiro->fecha_movimiento)->format('d/m/Y') }}, 
            se ha entrega al ciudadano(a) {{ strtoupper($retiro->nombre_ciudadano ?? 'N/A') }}, 
            del área {{ strtoupper($retiro->nombre_institucion ?? 'N/A') }}, los siguientes insumos:
        </p>

        <table>
            <thead>
                <tr>
                    <th>INSUMO</th>
                    <th>CANTIDAD</th>
                    <th>LOTE</th>
                </tr>
            </thead>
            <tbody>
                @if(isset($insumos) && count($insumos) > 0)
                    @foreach($insumos as $insumo)
                    <tr>
                        <td>{{ strtoupper($insumo->nombre_insumo) }}</td>
                        <td>{{ $insumo->cantidad }}</td>
                        <td>{{ $insumo->lote ?? 'N/A' }}</td>
                    </tr>
                    @endforeach
                    @if(count($insumos) > 1)
                    <tr style="background-color: #f5f5f5; font-weight: bold;">
                        <td style="text-align: right;">TOTAL:</td>
                        <td>{{ $retiro->cantidad_total ?? array_sum(array_column($insumos, 'cantidad')) }}</td>
                        <td>-</td>
                    </tr>
                    @endif
                @else
                    <tr>
                        <td>{{ strtoupper($retiro->nombre_insumo ?? 'N/A') }}</td>
                        <td>{{ $retiro->cantidad ?? 0 }}</td>
                        <td>{{ $retiro->nota_entrega ?? 'N/A' }}</td>
                    </tr>
                @endif
            </tbody>
        </table>

        @if($retiro->vehiculo_matricula)
        <div class="vehicle-info">
            <h3>INFORMACIÓN DE TRANSPORTE</h3>
            
            <div class="two-columns">
                <div class="column">
                    <div style="margin-bottom: 8px;">
                        <strong style="color: #555;">Chofer:</strong>
                    </div>
                    <div class="field-row">
                        <span class="field-label">Nombre:</span>
                        <span class="field-value">{{ strtoupper($retiro->nombre_chofer ?? 'N/A') }}</span>
                    </div>
                    <div class="field-row">
                        <span class="field-label">Cédula:</span>
                        <span class="field-value">{{ $retiro->cedula_chofer ?? 'N/A' }}</span>
                    </div>
                    
                    <div style="margin-top: 10px; margin-bottom: 8px;">
                        <strong style="color: #555;">Vehículo:</strong>
                    </div>
                    <div class="field-row">
                        <span class="field-label">Matrícula:</span>
                        <span class="field-value">{{ strtoupper($retiro->vehiculo_matricula) }}</span>
                    </div>
                    <div class="field-row">
                        <span class="field-label">Tipo:</span>
                        <span class="field-value">{{ strtoupper($retiro->tipo_vehiculo ?? 'N/A') }}</span>
                    </div>
                    <div class="field-row">
                        <span class="field-label">Capacidad de Carga:</span>
                        <span class="field-value">{{ $retiro->capacidad_carga ?? 'N/A' }} kg</span>
                    </div>
                    @if($retiro->vehiculo_marca)
                    <div class="field-row">
                        <span class="field-label">Marca:</span>
                        <span class="field-value">{{ strtoupper($retiro->vehiculo_marca) }}</span>
                    </div>
                    @endif
                    @if($retiro->vehiculo_modelo)
                    <div class="field-row">
                        <span class="field-label">Modelo:</span>
                        <span class="field-value">{{ strtoupper($retiro->vehiculo_modelo) }}</span>
                    </div>
                    @endif
                    @if($retiro->vehiculo_anio)
                    <div class="field-row">
                        <span class="field-label">Año:</span>
                        <span class="field-value">{{ $retiro->vehiculo_anio }}</span>
                    </div>
                    @endif
                    @if($retiro->vehiculo_color)
                    <div class="field-row">
                        <span class="field-label">Color:</span>
                        <span class="field-value">{{ strtoupper($retiro->vehiculo_color) }}</span>
                    </div>
                    @endif
                </div>
                
                <div class="column">
                    @if($retiro->numero_motor)
                    <div class="field-row">
                        <span class="field-label">Número de Motor:</span>
                        <span class="field-value">{{ strtoupper($retiro->numero_motor) }}</span>
                    </div>
                    @endif
                    @if($retiro->numero_serial)
                    <div class="field-row">
                        <span class="field-label">Número de Serial:</span>
                        <span class="field-value">{{ strtoupper($retiro->numero_serial) }}</span>
                    </div>
                    @endif
                    @if($retiro->numero_chasis)
                    <div class="field-row">
                        <span class="field-label">Número de Chasis:</span>
                        <span class="field-value">{{ strtoupper($retiro->numero_chasis) }}</span>
                    </div>
                    @endif
                    @if($retiro->combustible)
                    <div class="field-row">
                        <span class="field-label">Combustible:</span>
                        <span class="field-value">{{ strtoupper($retiro->combustible) }}</span>
                    </div>
                    @endif
                    @if($retiro->kilometraje)
                    <div class="field-row">
                        <span class="field-label">Kilometraje:</span>
                        <span class="field-value">{{ number_format($retiro->kilometraje, 2) }} km</span>
                    </div>
                    @endif
                    @if($retiro->numero_puertas)
                    <div class="field-row">
                        <span class="field-label">Número de Puertas:</span>
                        <span class="field-value">{{ $retiro->numero_puertas }}</span>
                    </div>
                    @endif
                    @if($retiro->numero_asientos)
                    <div class="field-row">
                        <span class="field-label">Número de Asientos:</span>
                        <span class="field-value">{{ $retiro->numero_asientos }}</span>
                    </div>
                    @endif
                </div>
            </div>
        </div>
        @endif

        @if($retiro->observacion)
        <div class="info-section">
            <div class="info-line">
                <span class="label">Observaciones:</span> {{ $retiro->observacion }}
            </div>
        </div>
        @endif
    </div>
</body>
</html>
