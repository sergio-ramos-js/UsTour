<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\VehiculoRequest;
use App\Models\Vehiculo;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class VehiculoController extends Controller
{
    public function index(Request $request): Response
    {
        $busqueda = $request->string('q')->trim()->limit(100, '')->toString();

        $vehiculos = Vehiculo::query()
            ->when($busqueda !== '', function ($query) use ($busqueda) {
                $like = '%'.$busqueda.'%';

                $query->where(function ($query) use ($like) {
                    $query->where('marca', 'like', $like)
                        ->orWhere('modelo', 'like', $like)
                        ->orWhere('color', 'like', $like)
                        ->orWhere('anio', 'like', $like);
                });
            })
            ->orderBy('marca')
            ->orderBy('modelo')
            ->orderBy('anio')
            ->paginate(10, ['id', 'marca', 'modelo', 'anio', 'color', 'capacidad_pasajeros'])
            ->withQueryString()
            ->through(fn (Vehiculo $vehiculo) => [
                'id' => $vehiculo->id,
                'marca' => $vehiculo->marca,
                'modelo' => $vehiculo->modelo,
                'anio' => $vehiculo->anio,
                'color' => $vehiculo->color,
                'capacidad_pasajeros' => $vehiculo->capacidad_pasajeros,
            ]);

        return Inertia::render('admin/vehiculos/index', [
            'vehiculos' => $vehiculos,
            'busqueda' => $busqueda,
        ]);
    }

    public function create(): Response
    {
        return Inertia::render('admin/vehiculos/form', [
            'vehiculo' => null,
        ]);
    }

    public function store(VehiculoRequest $request): RedirectResponse
    {
        Vehiculo::query()->create($request->validated());

        Inertia::flash('toast', [
            'type' => 'success',
            'message' => 'Vehículo guardado correctamente.',
        ]);

        return redirect()->route('vehiculos.index');
    }

    public function edit(Vehiculo $vehiculo): Response
    {
        return Inertia::render('admin/vehiculos/form', [
            'vehiculo' => [
                'id' => $vehiculo->id,
                'marca' => $vehiculo->marca,
                'modelo' => $vehiculo->modelo,
                'anio' => $vehiculo->anio,
                'color' => $vehiculo->color,
                'portaequipaje' => $vehiculo->portaequipaje,
                'capacidad_pasajeros' => $vehiculo->capacidad_pasajeros,
                'capacidad_baul' => $vehiculo->capacidad_baul,
            ],
        ]);
    }

    public function update(VehiculoRequest $request, Vehiculo $vehiculo): RedirectResponse
    {
        $vehiculo->update($request->validated());

        Inertia::flash('toast', [
            'type' => 'success',
            'message' => 'Vehículo guardado correctamente.',
        ]);

        return redirect()->route('vehiculos.index');
    }

    public function destroy(Vehiculo $vehiculo): RedirectResponse
    {
        $vehiculo->delete();

        return redirect()->route('vehiculos.index');
    }
}
