<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

/**
 * @property int $id
 * @property string $dia
 * @property string|null $empieza
 * @property string|null $termina
 */
#[Fillable([
    'chofer_id',
    'dia',
    'empieza',
    'termina',
    // 'nota',
])]
class Horario extends Model
{
    protected $table = 'horarios';

    /**
     * @return BelongsTo<Chofer, $this>
     */
    public function chofer(): BelongsTo
    {
        return $this->belongsTo(Chofer::class);
    }
}
