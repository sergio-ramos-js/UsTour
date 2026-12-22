import { Head, Link, router } from '@inertiajs/react';
import { useEffect, useState } from 'react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from '@/components/ui/table';
import { migas } from '@/lib/migas';
import { create, detalle, index } from '@/routes/drivers';

type ChoferRow = {
    id: number;
    nombre: string;
    slug: string;
    telefono: string | null;
    correo: string | null;
    activo: boolean;
    pago_hasta: string | null;
    publicado: boolean;
    vehiculo: string | null;
};

function fechaCorta(iso: string): string {
    const [anio, mes, dia] = iso.split('-');

    return `${dia}/${mes}/${anio}`;
}

function estado(chofer: ChoferRow): string {
    if (!chofer.activo) {
        return 'Inactivo';
    }

    return chofer.publicado ? 'Activo' : 'Vencido';
}

type PaginaChoferes = {
    data: ChoferRow[];
    current_page: number;
    last_page: number;
    total: number;
    from: number | null;
    to: number | null;
};

export default function DriversIndex({
    choferes,
    busqueda,
}: {
    choferes: PaginaChoferes;
    busqueda: string;
}) {
    const [texto, setTexto] = useState(busqueda);

    useEffect(() => {
        setTexto(busqueda);
    }, [busqueda]);

    useEffect(() => {
        const limpio = texto.trim();

        if (limpio === busqueda) {
            return;
        }

        const espera = window.setTimeout(() => {
            router.get(
                index.url({ query: limpio === '' ? {} : { q: limpio } }),
                {},
                { preserveState: true, preserveScroll: true, replace: true },
            );
        }, 300);

        return () => window.clearTimeout(espera);
    }, [texto, busqueda]);

    function ir(page: number) {
        const query: Record<string, string | number> = {};

        if (busqueda !== '') {
            query.q = busqueda;
        }

        if (page > 1) {
            query.page = page;
        }

        router.get(
            index.url({ query }),
            {},
            { preserveState: true, preserveScroll: true },
        );
    }

    const vacio =
        busqueda === ''
            ? 'Todavía no hay choferes.'
            : 'Ningún chofer coincide con la búsqueda.';
    const resumen =
        choferes.total === 0
            ? ''
            : choferes.last_page <= 1
              ? choferes.total === 1
                  ? '1 chofer'
                  : `${choferes.total} choferes`
              : `Mostrando ${choferes.from}–${choferes.to} de ${choferes.total}`;

    return (
        <>
            <Head title="Choferes" />
            <div className="flex h-full flex-1 flex-col gap-4 p-4">
                <div>
                    <div className="flex flex-wrap items-center gap-4">
                        <h1 className="text-xl font-semibold">Choferes</h1>
                    </div>
                    <p className="text-muted-foreground">
                        Cargá, editá o quitá las páginas de los choferes.
                    </p>
                </div>

                <div className="flex max-w-9/12 flex-col gap-2">
                    <div className="flex justify-between">
                        <div className="grid max-w-sm gap-2">
                            <Label htmlFor="buscar">Buscar</Label>
                            <Input
                                id="buscar"
                                value={texto}
                                onChange={(event) =>
                                    setTexto(event.target.value)
                                }
                                placeholder="Nombre, slug, teléfono o @"
                            />
                        </div>
                        <Button asChild className="self-end">
                            <Link href={create()}>Nuevo chofer</Link>
                        </Button>
                    </div>
                    <div className="overflow-hidden rounded-xl border">
                        <Table>
                            <TableHeader className="bg-neutral-100 dark:bg-neutral-800">
                                <TableRow className="hover:bg-neutral-100 dark:hover:bg-neutral-800">
                                    <TableHead>Nombre y apellido</TableHead>
                                    <TableHead>Slug</TableHead>
                                    <TableHead>Vehículo</TableHead>
                                    <TableHead>Teléfono</TableHead>
                                    <TableHead>Correo</TableHead>
                                    <TableHead>Estado</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {choferes.data.length === 0 ? (
                                    <TableRow>
                                        <TableCell
                                            colSpan={6}
                                            className="py-8 text-center text-muted-foreground"
                                        >
                                            {vacio}
                                        </TableCell>
                                    </TableRow>
                                ) : (
                                    choferes.data.map((chofer) => (
                                        <TableRow
                                            key={chofer.id}
                                            className="cursor-pointer"
                                            onClick={() =>
                                                router.visit(
                                                    detalle(chofer.slug),
                                                )
                                            }
                                        >
                                            <TableCell>
                                                <Link
                                                    href={detalle(chofer.slug)}
                                                    className="font-medium hover:underline"
                                                    onClick={(event) =>
                                                        event.stopPropagation()
                                                    }
                                                >
                                                    {chofer.nombre}
                                                </Link>
                                            </TableCell>
                                            <TableCell className="text-muted-foreground">
                                                /{chofer.slug}
                                            </TableCell>
                                            <TableCell>
                                                {chofer.vehiculo ??
                                                    'Sin vehículo'}
                                            </TableCell>
                                            <TableCell>
                                                {chofer.telefono ??
                                                    'Sin teléfono'}
                                            </TableCell>
                                            <TableCell>
                                                {chofer.correo ?? 'Sin correo'}
                                            </TableCell>
                                            <TableCell>
                                                <div className="flex flex-col items-start gap-1">
                                                    <Badge
                                                        variant={
                                                            chofer.publicado
                                                                ? 'default'
                                                                : 'destructive'
                                                        }
                                                        className={
                                                            chofer.publicado
                                                                ? 'border-transparent bg-[#15803d] text-white dark:bg-[#15803d]'
                                                                : chofer.activo
                                                                  ? 'border-transparent bg-amber-700 text-white dark:bg-amber-700'
                                                                  : 'dark:bg-destructive'
                                                        }
                                                    >
                                                        {estado(chofer)}
                                                    </Badge>
                                                    {chofer.pago_hasta && (
                                                        <span className="text-xs text-muted-foreground">
                                                            Hasta{' '}
                                                            {fechaCorta(
                                                                chofer.pago_hasta,
                                                            )}
                                                        </span>
                                                    )}
                                                </div>
                                            </TableCell>
                                        </TableRow>
                                    ))
                                )}
                            </TableBody>
                        </Table>
                    </div>

                    {choferes.total > 0 && (
                        <div className="flex flex-wrap items-center justify-between gap-3">
                            <p className="text-sm text-muted-foreground">
                                {resumen}
                            </p>
                            {choferes.last_page > 1 && (
                                <div className="flex items-center gap-2">
                                    <Button
                                        type="button"
                                        variant="outline"
                                        size="sm"
                                        disabled={choferes.current_page <= 1}
                                        onClick={() =>
                                            ir(choferes.current_page - 1)
                                        }
                                    >
                                        Anterior
                                    </Button>
                                    <span className="text-sm">
                                        {choferes.current_page} de{' '}
                                        {choferes.last_page}
                                    </span>
                                    <Button
                                        type="button"
                                        variant="outline"
                                        size="sm"
                                        disabled={
                                            choferes.current_page >=
                                            choferes.last_page
                                        }
                                        onClick={() =>
                                            ir(choferes.current_page + 1)
                                        }
                                    >
                                        Siguiente
                                    </Button>
                                </div>
                            )}
                        </div>
                    )}
                </div>
            </div>
        </>
    );
}

DriversIndex.layout = migas({
    title: 'Choferes',
    href: index(),
});
