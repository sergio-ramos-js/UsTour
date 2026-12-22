<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Support\Carbon;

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
 * @property Carbon|null $pago_hasta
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
    'pago_hasta',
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
            'pago_hasta' => 'date',
        ];
    }

    /**
     * La ficha se publica si está activo y el pago no venció.
     * Sin fecha, decide solo el checkbox.
     *
     * @param  Builder<static>  $query
     */
    public function scopePublicado(Builder $query): void
    {
        $hoy = self::hoy();

        $query->where('activo', true)->where(function (Builder $query) use ($hoy) {
            $query->whereNull('pago_hasta')->orWhere('pago_hasta', '>=', $hoy);
        });
    }

    public function publicado(): bool
    {
        if (! $this->activo) {
            return false;
        }

        if ($this->pago_hasta === null) {
            return true;
        }

        return $this->pago_hasta->toDateString() >= self::hoy();
    }

    private static function hoy(): string
    {
        return now('America/Argentina/Ushuaia')->toDateString();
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
