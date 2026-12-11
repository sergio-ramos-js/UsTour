<?php

namespace Database\Seeders;

use App\Models\Vehiculo;
use Illuminate\Database\Seeder;

class VehiculosComunesSeeder extends Seeder
{
    /**
     * Modelos más patentados en Argentina hacia fines de 2026, más la Kangoo,
     * que sigue siendo una de las furgonetas de trabajo más comunes.
     */
    public function run(): void
    {
        $vehiculos = [
            ['Toyota', 'Hilux', 'Blanco', false, 5, 'Caja de carga'],
            ['Fiat', 'Cronos', 'Gris', false, 5, '2 valijas grandes'],
            ['Ford', 'Ranger', 'Blanco', false, 5, 'Caja de carga'],
            ['Volkswagen', 'Amarok', 'Gris', false, 5, 'Caja de carga'],
            ['Ford', 'Territory', 'Negro', true, 5, '3 valijas medianas'],
            ['Peugeot', '208', 'Blanco', false, 5, '1 o 2 valijas'],
            ['Toyota', 'Yaris Cross', 'Gris', true, 5, '2 valijas grandes'],
            ['Volkswagen', 'Tera', 'Blanco', true, 5, '2 valijas medianas'],
            ['Toyota', 'Corolla Cross', 'Plata', true, 5, '3 valijas medianas'],
            ['Chevrolet', 'Tracker', 'Gris', true, 5, '2 valijas grandes'],
            ['Chevrolet', 'Onix', 'Blanco', false, 5, '1 o 2 valijas'],
            ['Toyota', 'Yaris', 'Plata', false, 5, '1 o 2 valijas'],
            ['Renault', 'Kangoo', 'Blanco', true, 5, 'Varias valijas'],
            ['Toyota', 'Corolla', 'Gris', false, 5, '2 valijas grandes'],
            ['Peugeot', '2008', 'Blanco', true, 5, '2 valijas grandes'],
        ];

        foreach ($vehiculos as [$marca, $modelo, $color, $portaequipaje, $pasajeros, $baul]) {
            Vehiculo::query()->firstOrCreate(
                ['marca' => $marca, 'modelo' => $modelo],
                [
                    'anio' => 2025,
                    'color' => $color,
                    'portaequipaje' => $portaequipaje,
                    'capacidad_pasajeros' => $pasajeros,
                    'capacidad_baul' => $baul,
                ],
            );
        }
    }
}
