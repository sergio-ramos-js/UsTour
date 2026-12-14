<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;
use Illuminate\Database\Eloquent\Relations\HasMany;

/**
 * @property string $nombre
 * @property string $slug
 * @property string|null $descripcion
 * @property string|null $descripcion_en
 * @property string|null $descripcion_pt
 * @property string|null $descripcion_zh
 * @property string|null $foto
 * @property string|null $telefono
 * @property string|null $telefono_secundario
 * @property string|null $correo
 * @property bool $activo
 * @property string|null $fondo
 * @property int|null $vehiculo_id
 */
#[Fillable(['nombre',
    'slug',
    'descripcion',
    'descripcion_en',
    'descripcion_pt',
    'descripcion_zh',
    'foto',
    'telefono',
    'telefono_secundario',
    'correo',
    'activo',
    'fondo',
    'vehiculo_id'])]
class Chofer extends Model
{
    protected $table = 'choferes';

    public function getRouteKeyName(): string
    {
        return 'slug';
    }

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'activo' => 'boolean',
        ];
    }

    /**
     * @return BelongsToMany<Lugar, $this>
     */
    public function lugares(): BelongsToMany
    {
        return $this->belongsToMany(Lugar::class, 'chofer_lugar')
            ->withPivot('orden')
            ->withTimestamps()
            ->orderByPivot('orden')
            ->orderBy('nombre');
    }

    /**
     * @return HasMany<Horario, $this>
     */
    public function horarios(): HasMany
    {
        return $this->hasMany(Horario::class)->orderBy('empieza');
    }

    /**
     * @return BelongsTo<Vehiculo, $this>
     */
    public function vehiculo(): BelongsTo
    {
        return $this->belongsTo(Vehiculo::class);
    }
}
