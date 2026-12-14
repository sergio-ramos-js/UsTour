import { usePage } from '@inertiajs/react';
import { Moon, Sun } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { usePublicAppearance } from '@/hooks/use-appearance';

const idiomas = [
    { codigo: 'es', nombre: 'Español' },
    { codigo: 'en', nombre: 'English' },
    { codigo: 'pt', nombre: 'Português' },
    { codigo: 'zh', nombre: '中文' },
] as const;

export function useTextos(): Record<string, string> {
    return usePage().props.textos;
}

export function ControlesPublicos() {
    const { resolvedAppearance, updateAppearance } = usePublicAppearance();
    const textos = useTextos();
    const isDark = resolvedAppearance === 'dark';

    return (
        <div className="flex items-center gap-2">
            <MenuIdioma />
            <button
                type="button"
                onClick={() => updateAppearance(isDark ? 'light' : 'dark')}
                className="inline-flex shrink-0 cursor-pointer items-center gap-2 rounded-full bg-neutral-950 px-3 py-1.5 text-sm text-white shadow-md ring-1 ring-white/80 hover:bg-neutral-800"
                aria-label={
                    isDark ? textos.activar_claro : textos.activar_oscuro
                }
            >
                {isDark ? (
                    <Sun className="size-4" />
                ) : (
                    <Moon className="size-4" />
                )}
                {isDark ? textos.claro : textos.oscuro}
            </button>
        </div>
    );
}

function MenuIdioma() {
    const textos = useTextos();
    const locale = usePage().props.locale;
    const [abierto, setAbierto] = useState(false);
    const menu = useRef<HTMLDivElement>(null);
    const actual =
        idiomas.find((idioma) => idioma.codigo === locale) ?? idiomas[0];

    useEffect(() => {
        if (!abierto) {
            return;
        }

        function cerrar(event: MouseEvent) {
            if (!menu.current?.contains(event.target as Node)) {
                setAbierto(false);
            }
        }

        function tecla(event: KeyboardEvent) {
            if (event.key === 'Escape') {
                setAbierto(false);
            }
        }

        document.addEventListener('mousedown', cerrar);
        document.addEventListener('keydown', tecla);

        return () => {
            document.removeEventListener('mousedown', cerrar);
            document.removeEventListener('keydown', tecla);
        };
    }, [abierto]);

    function elegir(codigo: string) {
        document.cookie = `locale=${codigo};path=/;max-age=31536000;SameSite=Lax`;
        window.location.reload();
    }

    return (
        <div ref={menu} className="relative">
            <button
                type="button"
                aria-haspopup="listbox"
                aria-expanded={abierto}
                aria-label={textos.idioma}
                onClick={() => setAbierto((valor) => !valor)}
                className="inline-flex cursor-pointer items-center rounded-full bg-neutral-950 px-3 py-1.5 text-sm text-white shadow-md ring-1 ring-white/80 hover:bg-neutral-800"
            >
                {actual.nombre}
            </button>
            {abierto && (
                <ul
                    role="listbox"
                    className="absolute right-0 z-20 mt-2 min-w-36 overflow-hidden rounded-xl bg-neutral-950 py-1 text-sm text-white shadow-md ring-1 ring-white/80"
                >
                    {idiomas.map((idioma) => (
                        <li key={idioma.codigo}>
                            <button
                                type="button"
                                role="option"
                                aria-selected={idioma.codigo === locale}
                                onClick={() => elegir(idioma.codigo)}
                                className="block w-full cursor-pointer px-3 py-2 text-left hover:bg-neutral-800"
                            >
                                {idioma.nombre}
                            </button>
                        </li>
                    ))}
                </ul>
            )}
        </div>
    );
}
