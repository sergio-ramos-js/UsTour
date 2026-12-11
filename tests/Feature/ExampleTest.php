<?php

test('la portada explica el sitio y sigue el idioma', function () {
    $this->get(route('home'))
        ->assertOk()
        ->assertSee('data-appearance-scope="public"', false)
        ->assertInertia(fn ($page) => $page
            ->component('public/home')
            ->where('locale', 'es')
            ->where('textos.inicio_1', 'Es la página de un chofer de turismo. Ahí ves los lugares a los que te lleva, los horarios, el contacto y el vehículo.')
            ->where('textos.inicio_publicar', 'Si querés publicar tu perfil, contactame al')
            ->where('textos.inicio_publicar_o', 'o a'));

    $this->withUnencryptedCookie('locale', 'en')
        ->get(route('home'))
        ->assertOk()
        ->assertInertia(fn ($page) => $page
            ->where('locale', 'en')
            ->where('textos.inicio_chofer', 'Are you a driver?'));

    $this->get(route('login'))
        ->assertOk()
        ->assertSee('data-appearance-scope="admin"', false);
});
