import { networkInterfaces } from 'node:os';
import inertia from '@inertiajs/vite';
import { wayfinder } from '@laravel/vite-plugin-wayfinder';
import babel from '@rolldown/plugin-babel';
import tailwindcss from '@tailwindcss/vite';
import react, { reactCompilerPreset } from '@vitejs/plugin-react';
import laravel from 'laravel-vite-plugin';
import { bunny } from 'laravel-vite-plugin/fonts';
import { defineConfig, lazyPlugins } from 'vite-plus';

// El iPhone no puede abrir ::1. El archivo public/hot tiene que nombrar la IP del Wi-Fi.
function ipDelWifi(): string {
    const redes = Object.entries(networkInterfaces()).flatMap(([nombre, lista]) =>
        (lista ?? [])
            .filter((red) => {
                const familia = String(red.family);

                return (
                    (familia === 'IPv4' || familia === '4') &&
                    !red.internal &&
                    !red.address.startsWith('169.254.')
                );
            })
            .map((red) => ({ nombre, ip: red.address })),
    );
    const wifi = redes.find((red) => /wi-?fi|wlan|wireless/i.test(red.nombre));

    return (
        wifi?.ip ??
        redes.find((red) => red.ip.startsWith('192.168.'))?.ip ??
        redes[0]?.ip ??
        'localhost'
    );
}

const ipDelCelular = ipDelWifi();

export default defineConfig({
    plugins: lazyPlugins(() => [
        laravel({
            input: ['resources/css/app.css', 'resources/js/app.tsx'],
            refresh: true,
            fonts: [
                bunny('Instrument Sans', {
                    weights: [400, 500, 600],
                }),
            ],
        }),
        inertia(),
        react(),
        babel({
            presets: [reactCompilerPreset()],
        }),
        tailwindcss(),
        wayfinder({
            formVariants: true,
        }),
    ]),
    server: {
        host: '0.0.0.0',
        hmr: { host: ipDelCelular },
        cors: {
            origin: [
                /^https?:\/\/(?:localhost|127\.0\.0\.1|\[::1\])(?::\d+)?$/,
                new RegExp(
                    `^https?:\\/\\/${ipDelCelular.replaceAll('.', '\\.')}(?::\\d+)?$`,
                ),
            ],
        },
        watch: {
            ignored: [
                '**/.agents/**',
                '**/.claude/**',
                '**/.cursor/**',
                '**/.junie/**',
                '**/vendor/**',
            ],
        },
    },
    lint: {
        ignorePatterns: [
            'vendor/**',
            'node_modules/**',
            'public/**',
            'bootstrap/ssr/**',
            'tailwind.config.js',
            'resources/js/actions/**',
            'resources/js/components/ui/*',
            'resources/js/routes/**',
            'resources/js/wayfinder/**',
        ],
        options: {
            denyWarnings: true,
            typeAware: true,
        },
    },
    fmt: {
        printWidth: 80,
        tabWidth: 4,
        singleQuote: true,
        semi: true,
        singleAttributePerLine: false,
        htmlWhitespaceSensitivity: 'css',
        ignorePatterns: [
            '.github/**',
            'composer.json',
            'resources/js/components/ui/*',
            'resources/views/mail/*',
        ],
        sortTailwindcss: {
            functions: ['clsx', 'cn', 'cva'],
            stylesheet: 'resources/css/app.css',
        },
    },
});
