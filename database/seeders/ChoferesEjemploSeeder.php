<?php

namespace Database\Seeders;

use App\Models\Chofer;
use App\Models\Lugar;
use App\Models\Vehiculo;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Storage;

class ChoferesEjemploSeeder extends Seeder
{
    /**
     * Choferes de ejemplo. Algunos tienen foto y otros no.
     * El fondo de la tarjeta alterna entre masculino y femenino.
     */
    public function run(): void
    {
        $vehiculos = Vehiculo::query()->pluck('id', 'modelo');
        $lugares = Lugar::query()->pluck('id', 'nombre');

        $choferes = [
            $this->fila('Lucas Fernández', 'lucas-fernandez', 'masculino', 'Hilux', '2901555201', 'lucas.fernandez@example.com', 'Hago salidas por la ciudad y por la ruta. Coordinamos el destino y el horario.', ['Laguna Esmeralda', 'Cerro Castor'], true),
            $this->fila('Lucía Pereira', 'lucia-pereira', 'femenino', 'Kangoo', '2901555202', 'lucia.pereira@example.com', 'Llevo a los puntos de la ciudad y a los paseos cortos de los alrededores.', ['Puerto Almanza', 'Glaciar Martial'], true),
            $this->fila('Héctor Maidana', 'hector-maidana', 'masculino', 'Corolla', '2901555203', 'hector.maidana@example.com', 'Trabajo con salidas de mañana. El recorrido lo vemos juntos.', ['Tren del Fin del Mundo', 'Paso Garibaldi'], true),
            $this->fila('Valentina Rivas', 'valentina-rivas', 'femenino', 'Territory', '2901555204', 'valentina.rivas@example.com', 'Hago traslados y paseos. Avisame el horario y el lugar.', ['Glaciar Martial', 'Laguna Esmeralda'], true),
            $this->fila('Nicolás Paredes', 'nicolas-paredes', 'masculino', 'Tera', '2901555205', 'nicolas.paredes@example.com', 'Salgo todos los días. El destino lo charlamos antes de salir.', ['Cerro Castor', 'Puerto Almanza'], true),
            $this->fila('Sofía Quiroga', 'sofia-quiroga', 'femenino', 'Tracker', '2901555206', 'sofia.quiroga@example.com', 'Llevo grupos chicos a los lugares de la zona.', ['Laguna Esmeralda', 'Tren del Fin del Mundo'], true),
            $this->fila('Diego Molina', 'diego-molina', 'masculino', 'Ranger', '2901555207', 'diego.molina@example.com', 'Hago recorridos largos y también traslados dentro de la ciudad.', ['Paso Garibaldi', 'Cerro Castor'], true),
            $this->fila('Camila Soto', 'camila-soto', 'femenino', '2008', '2901555208', 'camila.soto@example.com', 'Coordino el paseo con vos: destino y duración.', ['Puerto Almanza', 'Laguna Esmeralda'], true),
            $this->fila('Jorge Acosta', 'jorge-acosta', 'masculino', 'Cronos', '2901555209', 'jorge.acosta@example.com', 'Estoy para salidas de día. Escribime y vemos el recorrido.', ['Glaciar Martial', 'Paso Garibaldi'], false),
            $this->fila('Elena Vargas', 'elena-vargas', 'femenino', 'Yaris Cross', '2901555210', 'elena.vargas@example.com', 'Hago paseos cortos y traslados. El horario lo arreglamos.', ['Tren del Fin del Mundo', 'Puerto Almanza'], false),
            $this->fila('Mariana López', 'mariana-lopez', 'femenino', 'Onix', '2901555211', 'mariana.lopez@example.com', 'Llevo a los puntos turísticos de la zona.', ['Cerro Castor', 'Glaciar Martial'], false),
            $this->fila('Andrés Pereyra', 'andres-pereyra', 'masculino', 'Amarok', '2901555212', 'andres.pereyra@example.com', 'Salgo a la ruta y también hago traslados en la ciudad.', ['Laguna Esmeralda', 'Paso Garibaldi'], false),
        ];

        foreach ($choferes as $fila) {
            $chofer = Chofer::query()->firstOrCreate(
                ['slug' => $fila['slug']],
                [
                    'nombre' => $fila['nombre'],
                    'descripcion' => $fila['descripcion'],
                    'foto' => $this->foto($fila['slug'], $fila['con_foto']),
                    'telefono' => $fila['telefono'],
                    'correo' => $fila['correo'],
                    'activo' => true,
                    'fondo' => $fila['fondo'],
                    'vehiculo_id' => $vehiculos[$fila['modelo']] ?? null,
                ],
            );

            if (! $chofer->wasRecentlyCreated) {
                continue;
            }

            $chofer->horarios()->create([
                'dia' => 'Lunes a sábado',
                'empieza' => '09:00',
                'termina' => '18:00',
            ]);

            $orden = 1;
            $elegidos = [];

            foreach ($fila['lugares'] as $nombre) {
                if (! isset($lugares[$nombre])) {
                    continue;
                }

                $elegidos[$lugares[$nombre]] = ['orden' => $orden];
                $orden++;
            }

            $chofer->lugares()->sync($elegidos);
        }
    }

    /**
     * @param  list<string>  $lugares
     * @return array{nombre: string, slug: string, fondo: string, modelo: string, telefono: string, correo: string, descripcion: string, lugares: list<string>, con_foto: bool}
     */
    private function fila(
        string $nombre,
        string $slug,
        string $fondo,
        string $modelo,
        string $telefono,
        string $correo,
        string $descripcion,
        array $lugares,
        bool $conFoto,
    ): array {
        return [
            'nombre' => $nombre,
            'slug' => $slug,
            'fondo' => $fondo,
            'modelo' => $modelo,
            'telefono' => $telefono,
            'correo' => $correo,
            'descripcion' => $descripcion,
            'lugares' => $lugares,
            'con_foto' => $conFoto,
        ];
    }

    private function foto(string $slug, bool $conFoto): ?string
    {
        if (! $conFoto) {
            return null;
        }

        $origen = database_path('seeders/fotos/'.$slug.'.jpg');

        if (! is_file($origen)) {
            return null;
        }

        $destino = 'choferes/'.$slug.'.jpg';
        Storage::disk('public')->put($destino, (string) file_get_contents($origen));

        return $destino;
    }
}
