<!DOCTYPE html>
<html lang="es">
<head>
    <meta charset="utf-8">
    <title>Tarjeta de {{ $nombre }}</title>
    <style>
        * { box-sizing: border-box; }
        body {
            margin: 0;
            min-height: 100vh;
            display: flex;
            flex-direction: column;
            align-items: center;
            justify-content: center;
            gap: 28px;
            padding: 40px 24px;
            background:
                radial-gradient(circle at top, #f5f5f4 0%, #d6d3d1 55%, #a8a29e 100%);
            font-family: "Segoe UI", sans-serif;
            color: #1c1917;
        }
        .aviso {
            display: flex;
            flex-direction: column;
            align-items: center;
            gap: 8px;
            max-width: 520px;
            text-align: center;
        }
        .aviso p {
            margin: 0;
            font-size: 13px;
            line-height: 1.4;
            color: #44403c;
        }
        .bajar {
            font: inherit;
            font-size: 14px;
            padding: 8px 16px;
            border-radius: 8px;
            background: #1c1917;
            color: white;
            text-decoration: none;
        }
        .hoja {
            display: flex;
            flex-wrap: wrap;
            justify-content: center;
            gap: 28px;
        }
        .lado {
            display: flex;
            flex-direction: column;
            align-items: center;
            gap: 10px;
        }
        .lado span {
            font-size: 12px;
            letter-spacing: 0.16em;
            text-transform: uppercase;
            color: #44403c;
        }
        .tarjeta {
            --e: 1;
            width: 90mm;
            height: 60mm;
            overflow: hidden;
            border-radius: calc(4mm * var(--e));
            box-shadow: 0 16px 36px rgb(28 25 23 / 28%);
            position: relative;
        }
        .tarjeta.cartel {
            --e: 1.6667;
            width: 240mm;
            height: 160mm;
            display: flex;
            flex-direction: column;
            background: #1c1917;
        }
        .cartel .foto {
            position: relative;
            height: 100mm;
            flex: none;
            color: white;
            overflow: hidden;
            background: #1c1917 url("/images/ushuaia-header.jpg") center 28% / cover no-repeat;
        }
        .cartel .foto::before {
            content: "";
            position: absolute;
            inset: 0;
            background:
                linear-gradient(180deg, rgb(0 0 0 / 28%) 0%, transparent 28%),
                linear-gradient(180deg, transparent 38%, rgb(12 10 9 / 88%) 100%);
        }
        .cartel .banda {
            flex: 1;
            display: grid;
            grid-template-columns: 1fr 58mm;
            min-height: 0;
            background: #1c1917;
            color: #fafaf9;
        }
        .cartel .banda .contenido {
            height: auto;
            display: flex;
            flex-direction: column;
            justify-content: center;
            gap: 2.6mm;
            padding: 5mm 5mm 5mm 8mm;
        }
        .cartel .banda .marca {
            font-size: 12pt;
            letter-spacing: 0.18em;
            color: #d6d3d1;
        }
        .cartel .banda .descripcion {
            font-size: 11pt;
            line-height: 1.32;
        }
        .cartel .banda .descripcion + .descripcion { margin-top: 0; }
        .cartel .banda .url { font-size: 13pt; }
        .cartel .banda .qr {
            margin: auto 7mm auto 0;
            padding: 2.6mm;
            border-radius: 2.4mm;
        }
        .cartel .banda .qr svg {
            width: 44mm;
            height: 44mm;
        }
        .frente {
            color: white;
            background: #1c1917 url("/images/ushuaia-header.jpg") center 28% / cover no-repeat;
        }
        .frente::before {
            content: "";
            position: absolute;
            inset: 0;
            background:
                linear-gradient(180deg, rgb(0 0 0 / 28%) 0%, transparent 28%),
                linear-gradient(180deg, transparent 38%, rgb(12 10 9 / 88%) 100%);
        }
        .frente .contenido,
        .dorso .contenido,
        .cartel .foto .contenido {
            position: relative;
            z-index: 1;
            height: 100%;
            display: flex;
            flex-direction: column;
        }
        .tope {
            display: flex;
            align-items: center;
            justify-content: space-between;
            padding: calc(4.5mm * var(--e)) calc(5mm * var(--e)) 0;
        }
        .marca {
            margin: 0;
            font-size: calc(8pt * var(--e));
            font-weight: 700;
            letter-spacing: 0.22em;
            text-transform: uppercase;
        }
        .ciudad {
            margin: 0;
            font-size: calc(8pt * var(--e));
            letter-spacing: 0.14em;
            text-transform: uppercase;
        }
        .frente .pie,
        .cartel .pie {
            margin-top: auto;
            padding: 0 calc(5mm * var(--e)) calc(4.5mm * var(--e));
        }
        .nombre {
            margin: 0;
            font-size: calc(8pt * var(--e));
            font-weight: 400;
            letter-spacing: 0.08em;
            text-transform: uppercase;
            line-height: 1.2;
            color: #e7e5e4;
        }
        .oficio {
            margin: 0 0 calc(1.5mm * var(--e));
            display: flex;
            align-items: flex-end;
            gap: calc(2mm * var(--e));
            font-size: calc(16pt * var(--e));
            font-weight: 650;
            line-height: 1.05;
            letter-spacing: 0;
            text-transform: none;
            color: white;
        }
        .auto {
            width: calc(9mm * var(--e));
            height: calc(3.2mm * var(--e));
            fill: currentColor;
            stroke: none;
        }
        .dorso {
            display: grid;
            grid-template-columns: 1fr 34mm;
            background: #1c1917;
            color: #fafaf9;
        }
        .dorso .contenido {
            padding: 5mm 4mm 5mm 5mm;
            justify-content: space-between;
        }
        .dorso .marca { margin: 0; color: #d6d3d1; }
        .descripcion {
            margin: 0;
            font-size: 6.4pt;
            line-height: 1.28;
            color: #e7e5e4;
        }
        .descripcion + .descripcion { margin-top: 1.4mm; }
        .url {
            margin: 0;
            font-size: 8pt;
            line-height: 1.3;
        }
        .qr {
            margin: auto 3.5mm auto 1mm;
            padding: 1.6mm;
            background: white;
            border-radius: 2mm;
        }
        .qr svg {
            display: block;
            width: 28mm;
            height: 28mm;
        }
        .lado-cartel { flex-basis: 100%; }
        @media print {
            body { background: white; padding: 0; gap: 0; }
            .aviso, .lado span, .lado-cartel { display: none; }
            .hoja { gap: 0; }
            .lado { break-after: page; }
            .lado:last-child { break-after: auto; }
            .tarjeta { box-shadow: none; border-radius: 0; }
        }
        @page { size: 90mm 60mm; margin: 0; }
    </style>
</head>
<body>
    <div class="aviso">
        <a class="bajar" href="{{ $descarga }}">Descargar PDF</a>
        <p>Pasale este archivo al chofer. La tarjeta va a 9 × 6 cm, frente y dorso. La última hoja es el cartel, a 24 × 16 cm, de una sola cara, con la descripción y el QR. Si cambiás la dirección, descargalo de nuevo.</p>
    </div>
    <div class="hoja">
        <div class="lado">
            <span>Frente</span>
            <article class="tarjeta frente">
                <div class="contenido">
                    <div class="tope">
                        <p class="marca" translate="no">UsTour</p>
                        <p class="ciudad" translate="no">{{ $ciudad }}</p>
                    </div>
                    <div class="pie">
                        <p class="oficio">
                            Chofer · Driver
                            {!! file_get_contents(resource_path('tarjetas/auto.svg')) !!}
                        </p>
                        <h1 class="nombre">{{ $nombre }}</h1>
                    </div>
                </div>
            </article>
        </div>
        <div class="lado">
            <span>Dorso</span>
            <article class="tarjeta dorso">
                <div class="contenido">
                    <p class="marca" translate="no">UsTour</p>
                    <p class="descripcion">{{ $descripcion }}</p>
                    @if ($descripcionEn)
                        <p class="descripcion">{{ $descripcionEn }}</p>
                    @endif
                    <p class="url" translate="no">{{ $urlVisible }}</p>
                </div>
                <div class="qr" role="img" aria-label="Código QR hacia la página de {{ $nombre }}">
                    {!! $qr !!}
                </div>
            </article>
        </div>
        <div class="lado lado-cartel">
            <span>Cartel</span>
            <article class="tarjeta cartel">
                <div class="foto">
                    <div class="contenido">
                        <div class="tope">
                            <p class="marca" translate="no">UsTour</p>
                            <p class="ciudad" translate="no">{{ $ciudad }}</p>
                        </div>
                        <div class="pie">
                            <p class="oficio">
                                Chofer · Driver
                                {!! file_get_contents(resource_path('tarjetas/auto.svg')) !!}
                            </p>
                            <h1 class="nombre">{{ $nombre }}</h1>
                        </div>
                    </div>
                </div>
                <div class="banda">
                    <div class="contenido">
                        <p class="marca" translate="no">UsTour</p>
                        <p class="descripcion">{{ $descripcion }}</p>
                        @if ($descripcionEn)
                            <p class="descripcion">{{ $descripcionEn }}</p>
                        @endif
                        <p class="url" translate="no">{{ $urlVisible }}</p>
                    </div>
                    <div class="qr" role="img" aria-label="Código QR hacia la página de {{ $nombre }}">
                        {!! $qr !!}
                    </div>
                </div>
            </article>
        </div>
    </div>
</body>
</html>
