import { Head, Link, router } from '@inertiajs/react';
import { useEffect, useState } from 'react';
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
import { create, edit, index } from '@/routes/vehiculos';

type VehiculoRow = {
    id: number;
    marca: string;
    modelo: string;
    anio: number | null;
    color: string | null;
    capacidad_pasajeros: number;
};

type PaginaVehiculos = {
    data: VehiculoRow[];
    current_page: number;
    last_page: number;
    total: number;
    from: number | null;
    to: number | null;
};

export default function VehiculosIndex({
    vehiculos,
    busqueda,
}: {
    vehiculos: PaginaVehiculos;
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
            ? 'Todavía no hay vehículos.'
            : 'Ningún vehículo coincide con la búsqueda.';
    const resumen =
        vehiculos.total === 0
            ? ''
            : vehiculos.last_page <= 1
              ? vehiculos.total === 1
                  ? '1 vehículo'
                  : `${vehiculos.total} vehículos`
              : `Mostrando ${vehiculos.from}–${vehiculos.to} de ${vehiculos.total}`;

    return (
        <>
            <Head title="Vehículos" />
            <div className="flex h-full flex-1 flex-col gap-4 p-4">
                <div>
                    <h1 className="text-xl font-semibold">Vehículos</h1>
                    <p className="text-muted-foreground">
                        El catálogo de modelos. Después se elige uno en la ficha
                        de cada chofer.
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
                                placeholder="Marca, modelo, color o año"
                            />
                        </div>
                        <Button asChild className="self-end">
                            <Link href={create()}>Nuevo vehículo</Link>
                        </Button>
                    </div>
                    <div className="overflow-hidden rounded-xl border">
                        <Table>
                            <TableHeader className="bg-neutral-100 dark:bg-neutral-800">
                                <TableRow className="hover:bg-neutral-100 dark:hover:bg-neutral-800">
                                    <TableHead>Marca</TableHead>
                                    <TableHead>Modelo</TableHead>
                                    <TableHead>Año</TableHead>
                                    <TableHead>Color</TableHead>
                                    <TableHead>Pasajeros</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {vehiculos.data.length === 0 ? (
                                    <TableRow>
                                        <TableCell
                                            colSpan={5}
                                            className="py-8 text-center text-muted-foreground"
                                        >
                                            {vacio}
                                        </TableCell>
                                    </TableRow>
                                ) : (
                                    vehiculos.data.map((vehiculo) => (
                                        <TableRow
                                            key={vehiculo.id}
                                            className="cursor-pointer"
                                            onClick={() =>
                                                router.visit(edit(vehiculo.id))
                                            }
                                        >
                                            <TableCell>
                                                <Link
                                                    href={edit(vehiculo.id)}
                                                    className="font-medium hover:underline"
                                                    onClick={(event) =>
                                                        event.stopPropagation()
                                                    }
                                                >
                                                    {vehiculo.marca}
                                                </Link>
                                            </TableCell>
                                            <TableCell>
                                                {vehiculo.modelo}
                                            </TableCell>
                                            <TableCell>
                                                {vehiculo.anio ?? 'Sin año'}
                                            </TableCell>
                                            <TableCell>
                                                {vehiculo.color ?? 'Sin color'}
                                            </TableCell>
                                            <TableCell>
                                                {vehiculo.capacidad_pasajeros}
                                            </TableCell>
                                        </TableRow>
                                    ))
                                )}
                            </TableBody>
                        </Table>
                    </div>

                    {vehiculos.total > 0 && (
                        <div className="flex flex-wrap items-center justify-between gap-3">
                            <p className="text-sm text-muted-foreground">
                                {resumen}
                            </p>
                            {vehiculos.last_page > 1 && (
                                <div className="flex items-center gap-2">
                                    <Button
                                        type="button"
                                        variant="outline"
                                        size="sm"
                                        disabled={vehiculos.current_page <= 1}
                                        onClick={() =>
                                            ir(vehiculos.current_page - 1)
                                        }
                                    >
                                        Anterior
                                    </Button>
                                    <span className="text-sm">
                                        {vehiculos.current_page} de{' '}
                                        {vehiculos.last_page}
                                    </span>
                                    <Button
                                        type="button"
                                        variant="outline"
                                        size="sm"
                                        disabled={
                                            vehiculos.current_page >=
                                            vehiculos.last_page
                                        }
                                        onClick={() =>
                                            ir(vehiculos.current_page + 1)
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

VehiculosIndex.layout = migas({
    title: 'Vehículos',
    href: index(),
});
