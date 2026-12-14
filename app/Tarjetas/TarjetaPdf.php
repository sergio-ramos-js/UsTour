<?php

namespace App\Tarjetas;

use App\Models\Chofer;
use chillerlan\QRCode\Common\EccLevel;
use chillerlan\QRCode\Output\QRGdImagePNG;
use chillerlan\QRCode\QRCode;
use chillerlan\QRCode\QROptions;
use Illuminate\Http\Response;
use Mpdf\Mpdf;
use Mpdf\Output\Destination;
use RuntimeException;

class TarjetaPdf
{
    private const ANCHO_MM = 90;

    private const ALTO_MM = 60;

    private const CARTEL_ANCHO_MM = 240;

    private const CARTEL_ALTO_MM = 160;

    private const CARTEL_FOTO_ALTO_MM = 100;

    public function descarga(Chofer $chofer): Response
    {
        return response($this->armar($chofer), 200, [
            'Content-Type' => 'application/pdf',
            'Content-Disposition' => 'attachment; filename="ustour-'.$chofer->slug.'.pdf"',
        ]);
    }

    public function armar(Chofer $chofer): string
    {
        $datos = (new TarjetaDeChofer)->datos($chofer);
        $temporales = [];

        try {
            $frente = $this->frenteImagen(self::ANCHO_MM / self::ALTO_MM);
            $temporales[] = $frente;
            $frenteCartel = $this->frenteImagen(self::CARTEL_ANCHO_MM / self::CARTEL_FOTO_ALTO_MM);
            $temporales[] = $frenteCartel;
            $auto = $this->autoBlanco();
            $temporales[] = $auto;
            $qr = $this->qrPng($datos['url']);
            $temporales[] = $qr;

            $pdf = $this->documento();
            $this->paginaFrente($pdf, $frente, $auto, $datos, self::ANCHO_MM, self::ALTO_MM);
            $pdf->AddPage();
            $this->paginaDorso($pdf, $qr, $datos);
            $pdf->AddPageByArray([
                'orientation' => 'P',
                'sheet-size' => [self::CARTEL_ANCHO_MM, self::CARTEL_ALTO_MM],
                'margin-left' => 0,
                'margin-right' => 0,
                'margin-top' => 0,
                'margin-bottom' => 0,
                'margin-header' => 0,
                'margin-footer' => 0,
            ]);
            $this->paginaCartel($pdf, $frenteCartel, $auto, $qr, $datos);

            return $pdf->Output('', Destination::STRING_RETURN);
        } finally {
            foreach ($temporales as $ruta) {
                if (is_file($ruta)) {
                    unlink($ruta);
                }
            }
        }
    }

    private function documento(): Mpdf
    {
        $pdf = new Mpdf([
            'mode' => 'utf-8',
            'format' => [self::ANCHO_MM, self::ALTO_MM],
            'margin_left' => 0,
            'margin_right' => 0,
            'margin_top' => 0,
            'margin_bottom' => 0,
            'margin_header' => 0,
            'margin_footer' => 0,
            'tempDir' => storage_path('framework/cache'),
        ]);
        $pdf->SetAutoPageBreak(false);
        $pdf->AddPage();

        return $pdf;
    }

    /**
     * @param  array{nombre: string, ciudad: string, urlVisible: string, descripcion: string, descripcionEn: string}  $datos
     */
    private function paginaFrente(Mpdf $pdf, string $frente, string $auto, array $datos, float $ancho, float $alto): void
    {
        $pdf->Image($frente, 0, 0, $ancho, $alto, 'jpg', '', true, false);
        $this->textosFrente($pdf, $auto, $datos, $ancho, $alto);
    }

    /**
     * @param  array{urlVisible: string, descripcion: string, descripcionEn: string}  $datos
     */
    private function paginaDorso(Mpdf $pdf, string $qr, array $datos): void
    {
        $pdf->SetFillColor(28, 25, 23);
        $pdf->Rect(0, 0, self::ANCHO_MM, self::ALTO_MM, 'F');

        $pdf->WriteFixedPosHTML(
            '<div style="font-family:dejavusans;font-size:8pt;font-weight:bold;letter-spacing:1.6pt;color:#d6d3d1;">USTOUR</div>'
            .'<div style="margin-top:3mm;font-size:6.4pt;line-height:1.28;color:#e7e5e4;">'.$this->texto($datos['descripcion']).'</div>'
            .'<div style="margin-top:1.4mm;font-size:6.4pt;line-height:1.28;color:#e7e5e4;">'.$this->texto($datos['descripcionEn']).'</div>',
            5,
            5,
            47,
            42,
            'hidden',
        );
        $pdf->WriteFixedPosHTML(
            '<div style="font-family:dejavusans;font-size:8pt;color:#fafaf9;">'.$this->texto($datos['urlVisible']).'</div>',
            5,
            50.5,
            47,
            6,
        );

        $pdf->SetFillColor(255, 255, 255);
        $pdf->RoundedRect(55.3, 14.4, 31.2, 31.2, 2, 'F');
        $pdf->Image($qr, 56.9, 16, 28, 28, 'png', '', true, false);
    }

    /**
     * @param  array{nombre: string, ciudad: string, urlVisible: string, descripcion: string, descripcionEn: string}  $datos
     */
    private function paginaCartel(Mpdf $pdf, string $frente, string $auto, string $qr, array $datos): void
    {
        $fotoAlto = self::CARTEL_FOTO_ALTO_MM;
        $bandaAlto = self::CARTEL_ALTO_MM - $fotoAlto;

        $pdf->Image($frente, 0, 0, self::CARTEL_ANCHO_MM, $fotoAlto, 'jpg', '', true, false);
        $this->textosFrente($pdf, $auto, $datos, self::CARTEL_ANCHO_MM, $fotoAlto);

        $pdf->SetFillColor(28, 25, 23);
        $pdf->Rect(0, $fotoAlto, self::CARTEL_ANCHO_MM, $bandaAlto, 'F');

        $margen = 8;
        $pad = 2.6;
        $qrTam = 44;
        $caja = $qrTam + ($pad * 2);
        $qrX = self::CARTEL_ANCHO_MM - 7 - $caja;
        $textoAncho = $qrX - $margen - 6;

        $pdf->WriteFixedPosHTML(
            '<table style="width:100%;height:'.($bandaAlto - 8).'mm;border-collapse:collapse;"><tr><td style="vertical-align:middle;text-align:left;font-family:dejavusans;">'
            .'<div style="font-size:12pt;font-weight:bold;letter-spacing:2.2pt;color:#d6d3d1;">USTOUR</div>'
            .'<div style="margin-top:3mm;font-size:11pt;line-height:1.32;letter-spacing:0;text-align:left;color:#e7e5e4;">'.$this->texto($datos['descripcion']).'</div>'
            .'<div style="margin-top:2.4mm;font-size:11pt;line-height:1.32;letter-spacing:0;text-align:left;color:#e7e5e4;">'.$this->texto($datos['descripcionEn']).'</div>'
            .'<div style="margin-top:3.2mm;font-size:13pt;letter-spacing:0;text-align:left;color:#fafaf9;">'.$this->texto($datos['urlVisible']).'</div>'
            .'</td></tr></table>',
            $margen,
            $fotoAlto + 4,
            $textoAncho,
            $bandaAlto - 8,
            'hidden',
        );

        $qrY = $fotoAlto + (($bandaAlto - $caja) / 2);
        $pdf->SetFillColor(255, 255, 255);
        $pdf->RoundedRect($qrX, $qrY, $caja, $caja, 2.4, 'F');
        $pdf->Image($qr, $qrX + $pad, $qrY + $pad, $qrTam, $qrTam, 'png', '', true, false);
    }

    /**
     * @param  array{nombre: string, ciudad: string, urlVisible: string, descripcion: string, descripcionEn: string}  $datos
     */
    private function textosFrente(Mpdf $pdf, string $auto, array $datos, float $ancho, float $alto): void
    {
        $escala = $alto / self::ALTO_MM;
        $margen = 5 * $escala;
        $marca = $this->pt(8, $escala);
        $tituloPt = 16 * $escala;
        $nombre = $this->pt(8, $escala);

        $pdf->WriteFixedPosHTML(
            '<div style="font-family:dejavusans;font-size:'.$marca.'pt;font-weight:bold;letter-spacing:'.$this->pt(1.6, $escala).'pt;color:#ffffff;">USTOUR</div>',
            $margen,
            4.2 * $escala,
            40 * $escala,
            6 * $escala,
        );
        $pdf->WriteFixedPosHTML(
            '<div style="font-family:dejavusans;font-size:'.$marca.'pt;letter-spacing:'.$this->pt(1, $escala).'pt;color:#ffffff;text-align:right;text-transform:uppercase;">'.$this->texto($datos['ciudad']).'</div>',
            $ancho - $margen - (40 * $escala),
            4.2 * $escala,
            40 * $escala,
            6 * $escala,
        );

        $titulo = 'Chofer · Driver';
        $pdf->SetFont('dejavusans', 'B', $tituloPt);
        $anchoTitulo = $pdf->GetStringWidth($titulo);
        $y = 44.5 * $escala;

        $pdf->WriteFixedPosHTML(
            '<div style="font-family:dejavusans;font-size:'.$this->pt(16, $escala).'pt;font-weight:bold;line-height:1;margin:0;padding:0;color:#ffffff;">'.$titulo.'</div>',
            $margen,
            $y,
            70 * $escala,
            8 * $escala,
        );
        $pdf->Image($auto, $margen + $anchoTitulo + (2 * $escala), $y + (2.2 * $escala), 9 * $escala, 3.2 * $escala, 'svg', '', true, true, false, true, true);
        $pdf->WriteFixedPosHTML(
            '<div style="font-family:dejavusans;font-size:'.$nombre.'pt;letter-spacing:'.$this->pt(0.6, $escala).'pt;color:#e7e5e4;text-transform:uppercase;">'.$this->texto($datos['nombre']).'</div>',
            $margen,
            51.5 * $escala,
            $ancho - (2 * $margen),
            6 * $escala,
        );
    }

    private function frenteImagen(float $ratio): string
    {
        $origen = imagecreatefromjpeg(public_path('images/ushuaia-header.jpg'));
        if ($origen === false) {
            throw new RuntimeException('No se pudo abrir la foto de la tarjeta.');
        }

        $ancho = imagesx($origen);
        $alto = imagesy($origen);

        if ($ancho / $alto > $ratio) {
            $recorteAlto = $alto;
            $recorteAncho = (int) round($alto * $ratio);
            $x = (int) round(($ancho - $recorteAncho) / 2);
            $y = 0;
        } else {
            $recorteAncho = $ancho;
            $recorteAlto = (int) round($ancho / $ratio);
            $x = 0;
            $y = (int) round(($alto - $recorteAlto) * 0.28);
        }

        if ($recorteAncho < 1 || $recorteAlto < 1) {
            throw new RuntimeException('No se pudo armar la foto de la tarjeta.');
        }

        $destino = imagecreatetruecolor($recorteAncho, $recorteAlto);
        if ($destino === false) {
            throw new RuntimeException('No se pudo armar la foto de la tarjeta.');
        }

        imagecopyresampled($destino, $origen, 0, 0, $x, $y, $recorteAncho, $recorteAlto, $recorteAncho, $recorteAlto);
        imagedestroy($origen);
        $this->velos($destino);

        $ruta = $this->temporal('jpg');
        imagejpeg($destino, $ruta, 90);
        imagedestroy($destino);

        return $ruta;
    }

    private function velos(\GdImage $imagen): void
    {
        $ancho = imagesx($imagen) - 1;
        $alto = imagesy($imagen);
        imagealphablending($imagen, true);

        $limiteArriba = (int) ($alto * 0.28);
        for ($y = 0; $y < $limiteArriba; $y++) {
            $fuerza = 0.28 * (1 - ($y / max(1, $limiteArriba)));
            $color = imagecolorallocatealpha($imagen, 0, 0, 0, $this->alpha($fuerza));
            if ($color !== false) {
                imageline($imagen, 0, $y, $ancho, $y, $color);
            }
        }

        $inicio = (int) ($alto * 0.38);
        $tramo = max(1, $alto - $inicio);
        for ($y = $inicio; $y < $alto; $y++) {
            $fuerza = 0.88 * (($y - $inicio) / $tramo);
            $color = imagecolorallocatealpha($imagen, 12, 10, 9, $this->alpha($fuerza));
            if ($color !== false) {
                imageline($imagen, 0, $y, $ancho, $y, $color);
            }
        }
    }

    /**
     * @return int<0, 127>
     */
    private function alpha(float $fuerza): int
    {
        return max(0, min(127, (int) round(127 * (1 - $fuerza))));
    }

    private function autoBlanco(): string
    {
        $svg = file_get_contents(resource_path('tarjetas/auto.svg'));
        if ($svg === false) {
            throw new RuntimeException('No se pudo abrir el dibujo del auto.');
        }

        $ruta = $this->temporal('svg');
        file_put_contents($ruta, str_replace('currentColor', '#ffffff', $svg));

        return $ruta;
    }

    private function qrPng(string $url): string
    {
        $png = (new QRCode(new QROptions([
            'outputInterface' => QRGdImagePNG::class,
            'outputBase64' => false,
            'eccLevel' => EccLevel::H,
            'scale' => 12,
            'addQuietzone' => true,
        ])))->render($url);

        if (! is_string($png)) {
            throw new RuntimeException('El código QR no se pudo generar.');
        }

        $ruta = $this->temporal('png');
        file_put_contents($ruta, $png);

        return $ruta;
    }

    private function temporal(string $extension): string
    {
        $ruta = tempnam(sys_get_temp_dir(), 'ustour');
        if ($ruta === false) {
            throw new RuntimeException('No se pudo crear un archivo temporal.');
        }

        $conExtension = $ruta.'.'.$extension;
        rename($ruta, $conExtension);

        return $conExtension;
    }

    private function texto(string $valor): string
    {
        return htmlspecialchars($valor, ENT_QUOTES, 'UTF-8');
    }

    private function pt(float $base, float $escala): string
    {
        return rtrim(rtrim(sprintf('%.2f', $base * $escala), '0'), '.');
    }
}
