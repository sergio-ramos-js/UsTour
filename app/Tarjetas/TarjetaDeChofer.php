<?php

namespace App\Tarjetas;

use App\Models\Chofer;
use chillerlan\QRCode\Common\EccLevel;
use chillerlan\QRCode\QRCode;
use chillerlan\QRCode\QROptions;
use RuntimeException;

class TarjetaDeChofer
{
    public const CIUDAD = 'Ushuaia';

    /**
     * @return array{
     *     nombre: string,
     *     ciudad: string,
     *     url: string,
     *     urlVisible: string,
     *     descripcion: string,
     *     descripcionEn: string,
     *     qr: string
     * }
     */
    public function datos(Chofer $chofer): array
    {
        $url = route('drivers.show', ['slug' => $chofer->slug]);

        return [
            'nombre' => $chofer->nombre,
            'ciudad' => self::CIUDAD,
            'url' => $url,
            'urlVisible' => $this->sinEsquema($url),
            'descripcion' => $this->defecto('es'),
            'descripcionEn' => $this->defecto('en'),
            'qr' => $this->qr($url),
        ];
    }

    private function limpio(?string $texto): ?string
    {
        $texto = trim((string) $texto);

        if ($texto === '') {
            return null;
        }

        return preg_replace('/\s+/u', ' ', $texto);
    }

    private function defecto(string $locale): string
    {
        $texto = trans('descripcion_defecto', [], $locale);

        return $this->limpio(is_string($texto) ? $texto : '') ?? '';
    }

    private function sinEsquema(string $url): string
    {
        $visible = preg_replace('#^https?://#', '', $url);

        return is_string($visible) ? $visible : $url;
    }

    private function qr(string $url): string
    {
        $svg = (new QRCode(new QROptions([
            'outputBase64' => false,
            'svgAddXmlHeader' => false,
            'eccLevel' => EccLevel::H,
            'drawLightModules' => false,
            'addQuietzone' => true,
        ])))->render($url);

        if (! is_string($svg) || ! str_contains($svg, '<svg')) {
            throw new RuntimeException('El código QR no se pudo generar.');
        }

        return $svg;
    }
}
