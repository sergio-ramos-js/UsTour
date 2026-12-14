<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;
use Illuminate\Database\Eloquent\Relations\HasMany;

/**
 * @property int $id
 * @property string $nombre
 * @property string|null $descripcion
 * @property string|null $descripcion_en
 * @property string|null $descripcion_pt
 * @property string|null $descripcion_zh
 * @property string|null $ciudad
 */
#[Fillable(['nombre', 'descripcion', 'descripcion_en', 'descripcion_pt', 'descripcion_zh', 'ciudad'])]
class Lugar extends Model
{
    protected $table = 'lugares';

    /**
     * @return HasMany<LugarFoto, $this>
     */
    public function fotos(): HasMany
    {
        return $this->hasMany(LugarFoto::class)->orderBy('orden');
    }

    /**
     * @return BelongsToMany<Chofer, $this>
     */
    public function choferes(): BelongsToMany
    {
        return $this->belongsToMany(Chofer::class, 'chofer_lugar')
            ->withPivot('orden')
            ->withTimestamps();
    }
}
