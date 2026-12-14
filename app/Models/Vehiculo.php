<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

/**
 * @property string $marca
 * @property string $modelo
 * @property int|null $anio
 * @property string|null $color
 * @property bool $portaequipaje
 * @property int|null $capacidad_pasajeros
 * @property string|null $capacidad_baul
 */
#[Fillable(['marca', 'modelo', 'anio', 'color', 'portaequipaje', 'capacidad_pasajeros', 'capacidad_baul'])]
class Vehiculo extends Model
{
    protected $table = 'vehiculos';

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'anio' => 'integer',
            'portaequipaje' => 'boolean',
            'capacidad_pasajeros' => 'integer',
        ];
    }

    /**
     * @return HasMany<Chofer, $this>
     */
    public function choferes(): HasMany
    {
        return $this->hasMany(Chofer::class);
    }
}
