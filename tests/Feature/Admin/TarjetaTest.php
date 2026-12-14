<?php

use App\Models\Chofer;
use App\Models\User;

test('un visitante no abre la tarjeta', function () {
    $chofer = Chofer::query()->create([
        'nombre' => 'Andrés Pereyra',
        'slug' => 'andres-pereyra',
        'activo' => true,
    ]);

    $this->get(route('drivers.tarjeta', $chofer))->assertRedirect(route('login'));
    $this->get(route('drivers.tarjeta.pdf', $chofer))->assertRedirect(route('login'));
});

test('la tarjeta muestra el nombre, la direccion y un qr', function () {
    $this->actingAs(User::factory()->create());

    $chofer = Chofer::query()->create([
        'nombre' => 'Andrés Pereyra',
        'slug' => 'andres-pereyra',
        'activo' => true,
    ]);

    $visible = preg_replace('#^https?://#', '', route('drivers.show', ['slug' => $chofer->slug]));

    $respuesta = $this->get(route('drivers.tarjeta', $chofer));
    $html = $respuesta->getContent();

    $respuesta->assertOk()
        ->assertSee('Andrés Pereyra')
        ->assertSee('Ushuaia')
        ->assertSee('Chofer · Driver')
        ->assertSee('Descargar PDF')
        ->assertSee($visible, false)
        ->assertSee('<svg', false)
        ->assertDontSee('<?xml', false)
        ->assertSee('¿Necesitas ir a un lugar fuera de la ciudad', false)
        ->assertSee("I'll take you.")
        ->assertSee('Cartel')
        ->assertSee('9 × 6 cm')
        ->assertSee('24 × 16 cm');

    expect(strpos($html, 'Chofer · Driver'))->toBeLessThan(strpos($html, '<svg'));
});

test('al cambiar el slug la tarjeta usa la direccion nueva', function () {
    $this->actingAs(User::factory()->create());

    $chofer = Chofer::query()->create([
        'nombre' => 'Andrés Pereyra',
        'slug' => 'ruta-vieja',
        'activo' => true,
    ]);

    $this->get(route('drivers.tarjeta', $chofer))->assertSee('ruta-vieja', false);

    $chofer->update(['slug' => 'ruta-nueva']);

    $this->get(route('drivers.tarjeta', $chofer))
        ->assertSee('ruta-nueva', false)
        ->assertDontSee('ruta-vieja', false);
});

test('el pdf se descarga con el slug de ahora', function () {
    $this->actingAs(User::factory()->create());

    $chofer = Chofer::query()->create([
        'nombre' => 'Andrés Pereyra',
        'slug' => 'andres-pereyra',
        'activo' => true,
    ]);

    $respuesta = $this->get(route('drivers.tarjeta.pdf', $chofer));

    $respuesta->assertOk();
    $respuesta->assertDownload('ustour-andres-pereyra.pdf');
    expect($respuesta->headers->get('content-type'))->toContain('application/pdf');

    $pdf = $respuesta->getContent();
    expect($pdf)->toStartWith('%PDF');
    expect(preg_match_all('#/Type /Page(?!s)#', $pdf))->toBe(3);
    expect(substr_count($pdf, '/MediaBox [0 0 255.118 170.079]'))->toBe(2);
    expect(substr_count($pdf, '/MediaBox [0 0 680.315 453.543]'))->toBeGreaterThan(0);
});

test('la tarjeta usa la descripcion por defecto aunque el chofer tenga otra', function () {
    $this->actingAs(User::factory()->create());

    $chofer = Chofer::query()->create([
        'nombre' => 'Andrés Pereyra',
        'slug' => 'andres-pereyra',
        'descripcion' => 'Salgo a la ruta y también hago traslados en la ciudad.',
        'descripcion_en' => 'I drive the route and also do city transfers.',
        'activo' => true,
    ]);

    $this->get(route('drivers.tarjeta', $chofer))
        ->assertOk()
        ->assertSee('¿Necesitas ir a un lugar fuera de la ciudad', false)
        ->assertSee("I'll take you.")
        ->assertDontSee('Salgo a la ruta')
        ->assertDontSee('I drive the route');
});
